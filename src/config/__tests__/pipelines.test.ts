import * as fs from 'fs';
import * as path from 'path';

describe('CI/CD Pipelines Configuration (GH #3)', () => {
  const workflowsDir = path.resolve(__dirname, '../../../.github/workflows');

  const readWorkflow = (fileName: string): string => {
    const filePath = path.join(workflowsDir, fileName);
    expect(fs.existsSync(filePath)).toBe(true);
    return fs.readFileSync(filePath, 'utf-8');
  };

  it('uses Node 24-compatible GitHub Actions (@v6) across all workflows', () => {
    const workflowFiles = ['build.yml', 'ci-cd.yml', 'publish.yml', 'tests.yml'];

    for (const file of workflowFiles) {
      const content = readWorkflow(file);
      expect(content).toContain('actions/checkout@v6');
      expect(content).toContain('actions/setup-node@v6');
      expect(content).not.toMatch(/actions\/checkout@v[1-4]\b/);
      expect(content).not.toMatch(/actions\/setup-node@v[1-4]\b/);
      expect(content).not.toMatch(/actions\/upload-artifact@v[1-5]\b/);
    }
  });

  it('runs lint, typecheck, and coverage-enabled tests in tests.yml and ci-cd.yml', () => {
    const testsYml = readWorkflow('tests.yml');
    const ciCdYml = readWorkflow('ci-cd.yml');

    for (const content of [testsYml, ciCdYml]) {
      expect(content).toContain('node-version: [20, 22]');
      expect(content).toContain('yarn install --frozen-lockfile');
      expect(content).toContain('yarn lint');
      expect(content).toContain('yarn typecheck');
      expect(content).toContain('yarn test:ci');
      expect(content).toContain("if: matrix.node-version == 20 && env.CODECOV_TOKEN != ''");
    }
  });

  it('validates SDK and example app builds with frozen lockfile in build.yml and ci-cd.yml', () => {
    const buildYml = readWorkflow('build.yml');
    const ciCdYml = readWorkflow('ci-cd.yml');

    for (const content of [buildYml, ciCdYml]) {
      expect(content).toContain('yarn build');
      expect(content).toContain('cd example && yarn install --frozen-lockfile && yarn build');
      expect(content).toContain('actions/upload-artifact@v6');
    }
  });
});
