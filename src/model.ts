import { z } from 'zod';

export const VERSION = '0.13.1';

export const agentSchema = z.enum(['claude', 'codex', 'cursor', 'gemini', 'opencode', 'grok', 'antigravity']);
export type Agent = z.infer<typeof agentSchema>;

export const roots: Record<Agent, string> = {
  claude: '.claude/skills',
  codex: '.agents/skills',
  cursor: '.cursor/skills',
  gemini: '.gemini/skills',
  opencode: '.config/opencode/skills',
  grok: '.grok/skills',
  antigravity: '.gemini/config/skills',
};

export const instructionFiles: Partial<Record<Agent, string>> = { claude: '.claude/CLAUDE.md', codex: '.codex/AGENTS.md', opencode: '.config/opencode/AGENTS.md' };
export const defaultTargets: Agent[] = ['claude', 'codex', 'opencode'];

const slug = z.string().regex(/^[a-z0-9][a-z0-9-]*$/);
const skillID = z.string().refine(value => !value.includes('\\') && !value.includes('\0') && value.split('/').every(part => !!part && part !== '.' && part !== '..'));
const upstreamSchema = z.object({ repository: z.string(), path: z.string().default('.'), ref: z.string().default('main'), approved_tree: z.string().optional(), approved_commit: z.string().optional() });
const packageSchema = z.object({ name: slug, path: z.string(), claude_plugin: z.boolean().default(false), host_notes: z.string().optional(), local_files: z.array(z.string()).default([]), provenance_file: z.string().optional(), skill_naming: z.enum(['directory', 'frontmatter']).optional(), skill_prefix: slug.optional(), upstream: upstreamSchema.optional() });
export const manifestSchema = z.object({ schema_version: z.literal(1), skills_dir: z.string().default('skills'), packages: z.array(packageSchema).default([]), instructions: z.array(z.object({ path: z.string(), agents: z.array(agentSchema).default(defaultTargets), mode: z.enum(['append', 'symlink']).default('append') })).default([]), refresh: z.array(z.string().min(1)).default([]) });
export type Manifest = z.infer<typeof manifestSchema>;
export type Package = z.infer<typeof packageSchema>;
export type Upstream = z.infer<typeof upstreamSchema>;
export const configSchema = z.object({ repo: z.string(), agents: z.record(z.string(), z.string()).default({}), targets: z.array(agentSchema), engine: z.string(), command: z.string(), managed_links: z.record(z.string(), z.string()).default({}), managed_copies: z.record(z.string(), z.string()).default({}), managed_source_hashes: z.record(z.string(), z.string()).default({}), disabled_skills: z.array(skillID).default([]), backup: z.string().default('') });
export type Config = z.infer<typeof configSchema>;
export const healthSchema = z.object({ status: z.enum(['current', 'stale']).optional(), reason: z.string().nullable().optional(), last_attempt: z.number().optional(), last_success: z.number().optional(), revision: z.string().optional() });
const checkSchema = z.object({ checked_at: z.number(), latest_tree: z.string().optional(), approved_tree: z.string().optional(), status: z.enum(['current', 'review_available']).optional(), check_status: z.literal('unavailable').optional() });
export const checksSchema = z.record(z.string(), checkSchema);
export const installerSchema = z.object({ skills: z.record(z.string(), z.object({ source: z.string().optional(), sourceType: z.string().optional(), skillPath: z.string().optional() })).default({}) });
