import { execFileSync } from 'node:child_process';

// Use the source commit of this build, not a mutable branch name.
const revision = process.env.CF_PAGES_COMMIT_SHA || execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
if (!/^[a-f0-9]{40}$/.test(revision)) throw new Error('Expected a full Git SHA for the registry revision');

/** @type {import('next').NextConfig} */
const nextConfig = { output: 'export', trailingSlash: true, env: { YADS_REGISTRY_REVISION: revision } };

export default nextConfig;
