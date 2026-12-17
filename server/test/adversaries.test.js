import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import request from 'supertest';
import fs from 'fs';
import path from 'path';
import sharp from 'sharp';
import { fileURLToPath } from 'url';
import { createTestDb } from '../src/db.js';
import { createApp } from '../src/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_UPLOADS_DIR = path.join(__dirname, '../../data/uploads');

describe('Adversaries API - Template Delete & Token Update', () => {
  let db, app, server, io, agent, mapId;
  const createdFiles = [];

  beforeEach(async () => {
    db = createTestDb();
    const result = createApp(db, ':memory:');
    app = result.app;
    server = result.server;
    io = result.io;

    agent = request.agent(app);
    await agent.post('/api/auth/register').send({ username: 'gm_adv', password: 'password123' });
    await agent.post('/api/auth/login').send({ username: 'gm_adv', password: 'password123' });

    const mapRes = await agent.post('/api/maps').send({ name: 'Tactical Arena', map_type: 'rpg', is_active: 1 });
    mapId = mapRes.body.id;
  });

  afterEach(() => {
    if (db) db.close();
    if (server && server.close) server.close();
    for (const filePath of createdFiles) {
      if (fs.existsSync(filePath)) {
        try { fs.unlinkSync(filePath); } catch {}
      }
    }
    createdFiles.length = 0;
  });

  it('PATCH /api/adversaries/:id/token updates template token from uploaded image and syncs map tokens', async () => {
    // 1. Spawn an adversary so template and map token exist
    const spawnRes = await agent.post('/api/adversaries/spawn').send({
      mapId,
      count: 2,
      template: {
        name: 'Sathar Agent',
        category: 'npc',
        threat_tier: 3,
        species: 'Sathar',
        weapon: 'Laser Pistol',
        armor: 'Skein Suit',
      },
    });
    expect(spawnRes.status).toBe(201);
    const templateId = spawnRes.body.template.template_id;
    const tokenOutPath = path.join(DATA_UPLOADS_DIR, 'tokens', `${templateId}.png`);
    createdFiles.push(tokenOutPath);

    // 2. Create a raw test source image in data/uploads/
    if (!fs.existsSync(DATA_UPLOADS_DIR)) {
      fs.mkdirSync(DATA_UPLOADS_DIR, { recursive: true });
    }
    const rawFileName = `test_custom_portrait_${Date.now()}.png`;
    const rawDiskPath = path.join(DATA_UPLOADS_DIR, rawFileName);
    await sharp({
      create: { width: 64, height: 64, channels: 4, background: { r: 200, g: 50, b: 50, alpha: 1 } },
    })
      .png()
      .toFile(rawDiskPath);
    createdFiles.push(rawDiskPath);

    const emitSpy = vi.spyOn(io, 'emit');

    // 3. Call PATCH /api/adversaries/:id/token
    const patchRes = await agent
      .patch(`/api/adversaries/${templateId}/token`)
      .send({ source_image_url: `/uploads/${rawFileName}` });

    expect(patchRes.status).toBe(200);
    expect(patchRes.body.template.template_id).toBe(templateId);
    // Shares the original uploaded filename without creating a duplicate $tokenname-t$TIER file
    expect(patchRes.body.template.token_image_path).toBe(`/uploads/${rawFileName}`);
    expect(patchRes.body.updatedTokensCount).toBe(2);

    // Verify map tokens in DB were updated with the new avatar_url
    const activeMapRes = await agent.get('/api/maps/active?type=rpg');
    const mapTokens = activeMapRes.body.tokens.filter((t) => t.template_id === templateId);
    expect(mapTokens).toHaveLength(2);
    expect(mapTokens[0].avatar_url).toBe(`/uploads/${rawFileName}`);
    expect(mapTokens[1].avatar_url).toBe(`/uploads/${rawFileName}`);

    // Verify socket events emitted
    expect(emitSpy).toHaveBeenCalledWith('adversary:saved', expect.objectContaining({
      template: expect.objectContaining({ template_id: templateId }),
    }));
    expect(emitSpy).toHaveBeenCalledWith('token:updated', expect.objectContaining({
      token: expect.objectContaining({ template_id: templateId, avatar_url: `/uploads/${rawFileName}` }),
    }));
  });

  it('POST /api/adversaries/spawn shares original uploaded token filename across tiers without duplicating $tokenname-t$TIER files', async () => {
    if (!fs.existsSync(DATA_UPLOADS_DIR)) {
      fs.mkdirSync(DATA_UPLOADS_DIR, { recursive: true });
    }
    const sharedFileName = `shared_urkai_token_${Date.now()}.png`;
    const sharedDiskPath = path.join(DATA_UPLOADS_DIR, sharedFileName);
    await sharp({
      create: { width: 64, height: 64, channels: 4, background: { r: 40, g: 120, b: 200, alpha: 1 } },
    })
      .png()
      .toFile(sharedDiskPath);
    createdFiles.push(sharedDiskPath);

    // Spawn Tier 1 with uploaded token
    const tier1Res = await agent.post('/api/adversaries/spawn').send({
      mapId,
      count: 1,
      source_image_url: `/uploads/${sharedFileName}`,
      template: {
        name: 'Shared Token Raider',
        category: 'npc',
        threat_tier: 1,
        species: 'Frost Urkai',
      },
    });
    expect(tier1Res.status).toBe(201);
    expect(tier1Res.body.template.template_id).toBe('shared-token-raider-t1');
    expect(tier1Res.body.template.token_image_path).toBe(`/uploads/${sharedFileName}`);
    expect(tier1Res.body.tokens[0].avatar_url).toBe(`/uploads/${sharedFileName}`);
    expect(fs.existsSync(path.join(DATA_UPLOADS_DIR, 'tokens', 'shared-token-raider-t1.png'))).toBe(false);

    // Spawn Tier 3 of the same adversary with the same uploaded token (or inheriting from sibling)
    const tier3Res = await agent.post('/api/adversaries/spawn').send({
      mapId,
      count: 1,
      source_image_url: `/uploads/${sharedFileName}`,
      template: {
        name: 'Shared Token Raider',
        category: 'npc',
        threat_tier: 3,
        species: 'Frost Urkai',
      },
    });
    expect(tier3Res.status).toBe(201);
    expect(tier3Res.body.template.template_id).toBe('shared-token-raider-t3');
    expect(tier3Res.body.template.token_image_path).toBe(`/uploads/${sharedFileName}`);
    expect(tier3Res.body.tokens[0].avatar_url).toBe(`/uploads/${sharedFileName}`);
    expect(fs.existsSync(path.join(DATA_UPLOADS_DIR, 'tokens', 'shared-token-raider-t3.png'))).toBe(false);
  });

  it('PATCH /api/adversaries/:id/token returns 400 when source_image_url file is missing on disk', async () => {
    const spawnRes = await agent.post('/api/adversaries/spawn').send({
      mapId,
      count: 1,
      template: { name: 'Pirate Guard', category: 'npc', threat_tier: 1 },
    });
    const templateId = spawnRes.body.template.template_id;
    createdFiles.push(path.join(DATA_UPLOADS_DIR, 'tokens', `${templateId}.png`));

    const patchRes = await agent
      .patch(`/api/adversaries/${templateId}/token`)
      .send({ source_image_url: '/uploads/non_existent_file_99999.png' });

    expect(patchRes.status).toBe(400);
    expect(patchRes.body.error).toContain('not found');
  });

  it('POST /api/adversaries/spawn regenerates token when existing template points to a moved/missing file', async () => {
    // Insert a template whose token_image_path points to a moved file
    const saveRes = await agent.post('/api/adversaries').send({
      template_id: 'moved-token-beast-t2',
      name: 'Moved Token Beast',
      category: 'creature',
      threat_tier: 2,
      token_image_path: '/uploads/tokens/moved_elsewhere_missing.png',
      hp_max: 35,
      actions: [{ name: 'Bite', target_pct: 55, damage: '2d10' }],
    });
    expect(saveRes.status).toBe(201);

    const expectedOutput = path.join(DATA_UPLOADS_DIR, 'tokens', 'moved-token-beast-t2.png');
    createdFiles.push(expectedOutput);

    // Also create a dummy file at expectedOutput first to prove it checks templateObj.token_image_path existence
    fs.mkdirSync(path.dirname(expectedOutput), { recursive: true });
    if (fs.existsSync(expectedOutput)) fs.unlinkSync(expectedOutput);

    const spawnRes = await agent.post('/api/adversaries/spawn').send({
      mapId,
      templateId: 'moved-token-beast-t2',
      count: 1,
    });

    expect(spawnRes.status).toBe(201);
    expect(spawnRes.body.template.token_image_path).toMatch(/^\/uploads\/tokens\/moved-token-beast-t2\.png/);
    expect(fs.existsSync(expectedOutput)).toBe(true);
  });

  it('DELETE /api/adversaries/:id deletes template, decouples spawned map tokens, and emits adversary:deleted', async () => {
    // 1. Spawn an adversary onto mapId so tokens rows exist referencing template_id
    const spawnRes = await agent.post('/api/adversaries/spawn').send({
      mapId,
      count: 2,
      template: {
        name: 'Dralasite Mercenary',
        category: 'npc',
        threat_tier: 2,
        species: 'Dralasite',
        weapon: 'Needler Gun',
        armor: 'Reflect Suit',
      },
    });
    expect(spawnRes.status).toBe(201);
    const templateId = spawnRes.body.template.template_id;
    const tokenOutPath = path.join(DATA_UPLOADS_DIR, 'tokens', `${templateId}.png`);
    createdFiles.push(tokenOutPath);

    // Verify tokens were created referencing template_id
    const spawnedTokenIds = spawnRes.body.tokens.map((t) => t.id);
    expect(spawnedTokenIds).toHaveLength(2);

    const emitSpy = vi.spyOn(io, 'emit');

    // 2. Call DELETE /api/adversaries/:id
    const deleteRes = await agent.delete(`/api/adversaries/${templateId}`);
    expect(deleteRes.status).toBe(200);
    expect(deleteRes.body).toEqual({ success: true });

    // 3. Verify socket event emitted with { id: templateId }
    expect(emitSpy).toHaveBeenCalledWith('adversary:deleted', { id: templateId });

    // 4. Verify template is removed from GET /api/adversaries
    const listRes = await agent.get('/api/adversaries');
    expect(listRes.status).toBe(200);
    const foundTemplate = listRes.body.find((t) => t.template_id === templateId);
    expect(foundTemplate).toBeUndefined();

    // 5. Verify map tokens remain on the map with template_id: null
    const activeMapRes = await agent.get('/api/maps/active?type=rpg');
    expect(activeMapRes.status).toBe(200);
    const remainingTokens = activeMapRes.body.tokens.filter((t) => spawnedTokenIds.includes(t.id));
    expect(remainingTokens).toHaveLength(2);
    for (const t of remainingTokens) {
      expect(t.template_id).toBeNull();
    }

    // Direct DB check
    const dbTokens = db.prepare('SELECT id, template_id FROM tokens WHERE id IN (?, ?)').all(spawnedTokenIds[0], spawnedTokenIds[1]);
    expect(dbTokens).toHaveLength(2);
    expect(dbTokens[0].template_id).toBeNull();
    expect(dbTokens[1].template_id).toBeNull();
  });

  it('DELETE /api/adversaries/:id returns 404 for nonexistent template', async () => {
    const res = await agent.delete('/api/adversaries/does-not-exist');
    expect(res.status).toBe(404);
  });

  it('PATCH /api/adversaries/:id/token rejects directory paths and directory traversal outside uploads', async () => {
    const spawnRes = await agent.post('/api/adversaries/spawn').send({
      mapId,
      count: 1,
      template: { name: 'Boundary Guard', category: 'npc', threat_tier: 1 },
    });
    const templateId = spawnRes.body.template.template_id;
    createdFiles.push(path.join(DATA_UPLOADS_DIR, 'tokens', `${templateId}.png`));

    // Reject upload directory itself (is a directory, not a file)
    const dirRes = await agent
      .patch(`/api/adversaries/${templateId}/token`)
      .send({ source_image_url: '/uploads' });
    expect(dirRes.status).toBe(400);

    // Reject path traversal outside uploads root
    const traversalRes = await agent
      .patch(`/api/adversaries/${templateId}/token`)
      .send({ source_image_url: '/uploads/../../package.json' });
    expect(traversalRes.status).toBe(400);
  });

  it('rejects non-GM Player access with 403 on adversary mutations and art generation', async () => {
    // Create Player
    await agent.post('/api/auth/register').send({ username: 'playerAdv', password: 'password123', role: 'Player' });
    const pAgent = request.agent(app);
    await pAgent.post('/api/auth/login').send({ username: 'playerAdv', password: 'password123' });

    // POST /api/adversaries (create) -> 403
    const createRes = await pAgent.post('/api/adversaries').send({ name: 'Hacked Template' });
    expect(createRes.status).toBe(403);

    // POST /api/adversaries/spawn -> 403
    const spawnRes = await pAgent.post('/api/adversaries/spawn').send({ mapId, template: { name: 'Hacked Spawn' } });
    expect(spawnRes.status).toBe(403);

    // POST /api/adversaries/generate-token-art -> 403
    const artRes = await pAgent.post('/api/adversaries/generate-token-art').send({ prompt: 'test' });
    expect(artRes.status).toBe(403);

    // PATCH /api/adversaries/:id/token -> 403
    const patchRes = await pAgent.patch('/api/adversaries/tpl_1/token').send({ source_image_url: '/uploads/test.png' });
    expect(patchRes.status).toBe(403);

    // DELETE /api/adversaries/:id -> 403
    const delRes = await pAgent.delete('/api/adversaries/tpl_1');
    expect(delRes.status).toBe(403);
  });

  it('POST /api/adversaries accepts id as fallback for template_id', async () => {
    const res = await agent.post('/api/adversaries').send({
      id: 'adv-fallback-test',
      name: 'Fallback Warrior',
      category: 'npc',
      threat_tier: 2,
      hp_max: 50,
      defense_summary: 'Skein Suit',
      movement: '12 m/s',
      initiative_mod: 5,
      actions: [{ name: 'Laser', target_pct: 50, damage: '1d10' }],
      traits: [],
      system_data: {},
    });

    expect(res.status).toBe(201);
    expect(res.body.template_id).toBe('adv-fallback-test');
    expect(res.body.name).toBe('Fallback Warrior');

    const fetched = await agent.get('/api/adversaries/adv-fallback-test');
    expect(fetched.status).toBe(200);
    expect(fetched.body.template_id).toBe('adv-fallback-test');
  });

  it('POST /api/adversaries/spawn rejects path traversal and invalid characters in template_id', async () => {
    const traversalRes = await agent.post('/api/adversaries/spawn').send({
      mapId,
      template: {
        template_id: '../../traversal_test',
        name: 'Evil Adversary',
        category: 'npc',
        threat_tier: 1,
        actions: [{ name: 'Bite' }],
      },
    });
    expect(traversalRes.status).toBe(400);

    const backslashRes = await agent.post('/api/adversaries/spawn').send({
      mapId,
      template: {
        template_id: '..\\traversal_test',
        name: 'Evil Adversary 2',
        category: 'npc',
        threat_tier: 1,
        actions: [{ name: 'Bite' }],
      },
    });
    expect(backslashRes.status).toBe(400);

    const invalidCharRes = await agent.post('/api/adversaries/spawn').send({
      mapId,
      template: {
        template_id: 'bad id with spaces!',
        name: 'Evil Adversary 3',
        category: 'npc',
        threat_tier: 1,
        actions: [{ name: 'Bite' }],
      },
    });
    expect(invalidCharRes.status).toBe(400);
  });

  it('PUT /api/adversaries/:id updates attacks, damage, traits & stats, syncs map tokens, and emits events', async () => {
    const tplId = `editable-raider-t2-${Date.now()}`;
    const createRes = await agent.post('/api/adversaries').send({
      template_id: tplId,
      name: 'Frost Raider',
      category: 'npc',
      threat_tier: 2,
      token_image_path: '',
      token_size: 1,
      hp_max: 20,
      defense_summary: 'Chainmail',
      movement: '12 m/s',
      initiative_mod: 2,
      actions: [{ name: 'Axe', target_pct: 55, damage: '2d10' }],
      traits: [{ name: 'Hardy', description: 'Tough warrior' }],
      system_data: { ess_max: 10 },
    });
    expect(createRes.status).toBe(201);

    const spawnRes = await agent.post('/api/adversaries/spawn').send({
      mapId,
      templateId: tplId,
      count: 2,
    });
    expect(spawnRes.status).toBe(201);
    const [healthyToken, woundedToken] = spawnRes.body.tokens;

    // Damage second token before editing template hp_max
    await agent.put(`/api/tokens/${woundedToken.id}`).send({ current_hp: 11 });

    const emitSpy = vi.spyOn(io, 'emit');

    const updateRes = await agent.put(`/api/adversaries/${tplId}`).send({
      name: 'Frost Warlord',
      threat_tier: 3,
      hp_max: 35,
      initiative_mod: 6,
      movement: '14 m/s',
      defense_summary: 'Heavy Plate (1/4 DR)',
      actions: [
        { name: 'Greataxe', target_pct: 72, damage: '3d10+4', range: 'Melee', ess_cost: 0, description: 'Brutal cleave' },
        { name: 'Frost Bolt', target_pct: 60, damage: '2d10', range: '25m', ess_cost: 3, description: 'Chilling beam' },
      ],
      traits: [
        { name: 'Relentless', description: 'Ignores first stun' },
        { name: 'Pack Leader', description: '+10% nearby allies' },
      ],
      system_data: { ess_max: 18 },
    });

    expect(updateRes.status).toBe(200);
    expect(updateRes.body.updatedTokensCount).toBe(2);
    expect(updateRes.body.template.name).toBe('Frost Warlord');
    expect(updateRes.body.template.threat_tier).toBe(3);
    expect(updateRes.body.template.hp_max).toBe(35);
    expect(updateRes.body.template.actions).toEqual([
      { name: 'Greataxe', target_pct: 72, damage: '3d10+4', range: 'Melee', ess_cost: 0, description: 'Brutal cleave' },
      { name: 'Frost Bolt', target_pct: 60, damage: '2d10', range: '25m', ess_cost: 3, description: 'Chilling beam' },
    ]);
    expect(updateRes.body.template.traits).toHaveLength(2);

    const fetched = await agent.get(`/api/adversaries/${tplId}`);
    expect(fetched.status).toBe(200);
    expect(fetched.body.actions[0].damage).toBe('3d10+4');

    const mapState = await agent.get('/api/maps/active?type=rpg');
    const updatedHealthy = mapState.body.tokens.find((t) => t.id === healthyToken.id);
    const updatedWounded = mapState.body.tokens.find((t) => t.id === woundedToken.id);
    expect(updatedHealthy.max_hp).toBe(35);
    expect(updatedHealthy.current_hp).toBe(35);
    expect(updatedWounded.max_hp).toBe(35);
    expect(updatedWounded.current_hp).toBe(11);

    expect(emitSpy).toHaveBeenCalledWith('adversary:saved', expect.objectContaining({
      template: expect.objectContaining({ template_id: tplId, hp_max: 35 }),
    }));
    expect(emitSpy).toHaveBeenCalledWith('token:updated', expect.objectContaining({
      token: expect.objectContaining({ template_id: tplId, max_hp: 35 }),
    }));
  });

  it('PUT /api/adversaries/:id validates permissions, existence, and payload fields', async () => {
    const missingRes = await agent.put('/api/adversaries/does-not-exist').send({ name: 'Ghost' });
    expect(missingRes.status).toBe(404);

    const tplId = `validate-edit-${Date.now()}`;
    await agent.post('/api/adversaries').send({
      template_id: tplId,
      name: 'Scout',
      category: 'npc',
      threat_tier: 1,
      token_image_path: '',
      hp_max: 15,
      defense_summary: 'Leather',
      movement: '12 m/s',
      initiative_mod: 1,
      actions: [{ name: 'Knife', target_pct: 45, damage: '1d10' }],
      traits: [],
      system_data: {},
    });

    const badActions = await agent.put(`/api/adversaries/${tplId}`).send({ actions: 'not-an-array' });
    expect(badActions.status).toBe(400);

    const badTier = await agent.put(`/api/adversaries/${tplId}`).send({ threat_tier: 99 });
    expect(badTier.status).toBe(400);

    // Non-GM player is rejected with 403
    await agent.post('/api/auth/register').send({ username: 'player_edit_denied', password: 'password123', role: 'Player' });
    const pAgent = request.agent(app);
    await pAgent.post('/api/auth/login').send({ username: 'player_edit_denied', password: 'password123' });
    const deniedRes = await pAgent.put(`/api/adversaries/${tplId}`).send({ name: 'Hacked' });
    expect(deniedRes.status).toBe(403);
  });
});
