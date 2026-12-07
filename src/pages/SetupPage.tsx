import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  Circle,
  Code2,
  Copy,
  Laptop,
  Package,
  Sparkles,
  Terminal,
  Wrench,
} from 'lucide-react';

type OsId = 'windows' | 'macos' | 'linux';
type LinuxDistro = 'ubuntu' | 'fedora' | 'arch';

interface CommandBlockProps {
  label?: string;
  code: string;
}

function detectInitialOs(): OsId {
  if (typeof navigator === 'undefined') return 'windows';
  const ua = navigator.userAgent.toLowerCase();
  if (ua.includes('mac')) return 'macos';
  if (ua.includes('linux') && !ua.includes('android')) return 'linux';
  return 'windows';
}

function renderInlineCode(text: string) {
  const parts = text.split(/(`[^`]+`)/g);
  return parts.map((part, idx) =>
    part.startsWith('`') && part.endsWith('`') && part.length > 2 ? (
      <code
        key={idx}
        className="px-1.5 py-0.5 font-mono text-[0.92em] bg-[var(--inline-code-bg)] text-[var(--inline-code-fg)]"
      >
        {part.slice(1, -1)}
      </code>
    ) : (
      part
    ),
  );
}

function CommandBlock({ label, code }: CommandBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback if clipboard API is unavailable
    }
  };

  return (
    <div className="overflow-hidden bg-[var(--code-bg)] border border-[var(--code-border)]">
      <div className="px-3.5 py-2 border-b border-[var(--code-border)] bg-[var(--code-header)] flex items-center justify-between gap-2">
        <span className="text-[11px] font-mono text-[var(--code-muted)]">
          {label ?? 'Terminal'}
        </span>
        <button
          type="button"
          onClick={() => void handleCopy()}
          className="px-2 py-0.5 text-[11px] font-medium inline-flex items-center gap-1 transition-colors bg-[var(--surface-hover)] text-[var(--code-fg)] hover:opacity-90"
          aria-label={`Copy ${label ?? 'command'}`}
        >
          {copied ? (
            <>
              <Check className="w-3 h-3 text-[var(--run)]" />
              <span className="text-[var(--run)]">Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3 h-3" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="p-3.5 text-xs font-mono text-[var(--code-fg)] overflow-x-auto leading-relaxed whitespace-pre">
        {code}
      </pre>
    </div>
  );
}

const OS_TABS: Array<{ id: OsId; label: string; shell: string }> = [
  { id: 'windows', label: 'Windows', shell: 'PowerShell' },
  { id: 'macos', label: 'macOS', shell: 'Terminal (zsh)' },
  { id: 'linux', label: 'Linux', shell: 'Terminal (bash/zsh)' },
];

const PACKAGE_OPTIONS: Array<{ name: string; desc: string; group: string }> = [
  { name: 'numpy', desc: 'Fast arrays & numerical computing', group: 'Data' },
  { name: 'pandas', desc: 'DataFrames & CSV analysis', group: 'Data' },
  { name: 'matplotlib', desc: 'Charts & visualizations', group: 'Data' },
  { name: 'pytest', desc: 'Automated unit testing', group: 'Tools' },
  { name: 'ruff', desc: 'Ultra-fast linter & formatter', group: 'Tools' },
  { name: 'requests', desc: 'HTTP client for APIs', group: 'Web' },
  { name: 'fastapi', desc: 'Modern Python web APIs', group: 'Web' },
  { name: 'flask', desc: 'Lightweight web framework', group: 'Web' },
];

const CHECKLIST_STEPS = [
  { id: 'install', label: 'Install Python 3.12+' },
  { id: 'verify', label: 'Verify version in terminal' },
  { id: 'venv', label: 'Create & activate a virtual environment' },
  { id: 'packages', label: 'Install packages & run smoke test' },
  { id: 'editor', label: 'Configure VS Code / Cursor interpreter' },
];

export function SetupPage() {
  const [os, setOs] = useState<OsId>(() => detectInitialOs());
  const [distro, setDistro] = useState<LinuxDistro>('ubuntu');
  const [selectedPackages, setSelectedPackages] = useState<string[]>([
    'numpy',
    'pandas',
    'matplotlib',
    'pytest',
  ]);
  const [completedSteps, setCompletedSteps] = useState<string[]>([]);

  const togglePackage = (pkg: string) => {
    setSelectedPackages((prev) =>
      prev.includes(pkg) ? prev.filter((p) => p !== pkg) : [...prev, pkg],
    );
  };

  const toggleStep = (id: string) => {
    setCompletedSteps((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id],
    );
  };

  const pythonCmd = os === 'windows' ? 'py' : 'python3';
  const shortcutPalette = os === 'macos' ? 'Cmd + Shift + P' : 'Ctrl + Shift + P';

  const installSnippet = useMemo(() => {
    if (os === 'windows') {
      return {
        primaryLabel: 'PowerShell (winget — recommended)',
        primaryCode: `# Install Python 3.12 via Windows Package Manager
winget install -e --id Python.Python.3.12

# Close and reopen PowerShell after installation`,
        altLabel: 'Alternative: Install uv (manages Python versions & venvs in one tool)',
        altCode: `powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"
uv python install 3.12`,
      };
    }
    if (os === 'macos') {
      return {
        primaryLabel: 'Terminal (Homebrew — recommended)',
        primaryCode: `# Install Homebrew if you don't have it yet:
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Install Python 3.12
brew install python@3.12`,
        altLabel: 'Alternative: Install uv (fast Python & package manager)',
        altCode: `curl -LsSf https://astral.sh/uv/install.sh | sh
uv python install 3.12`,
      };
    }
    const linuxInstallMap: Record<LinuxDistro, { label: string; code: string }> = {
      ubuntu: {
        label: 'Ubuntu / Debian (apt)',
        code: `sudo apt update
sudo apt install -y python3 python3-pip python3-venv`,
      },
      fedora: {
        label: 'Fedora / RHEL (dnf)',
        code: `sudo dnf install -y python3 python3-pip`,
      },
      arch: {
        label: 'Arch Linux (pacman)',
        code: `sudo pacman -Syu python python-pip`,
      },
    };
    return {
      primaryLabel: linuxInstallMap[distro].label,
      primaryCode: linuxInstallMap[distro].code,
      altLabel: 'Alternative (any distro): Install Python 3.12 with uv without touching system Python',
      altCode: `curl -LsSf https://astral.sh/uv/install.sh | sh
uv python install 3.12`,
    };
  }, [os, distro]);

  const verifyCode = useMemo(() => {
    if (os === 'windows') {
      return `py --version
# Expected: Python 3.12.x (or newer)

py -m pip --version`;
    }
    return `python3 --version
# Expected: Python 3.12.x (or newer)

python3 -m pip --version`;
  }, [os]);

  const venvCode = useMemo(() => {
    if (os === 'windows') {
      return `# 1. Create a project folder
mkdir my-python-project
cd my-python-project

# 2. Create an isolated virtual environment named .venv
py -m venv .venv

# 3. Activate it (PowerShell)
.\\.venv\\Scripts\\Activate.ps1

# Your prompt should now start with (.venv)
# To exit the environment later, run:
deactivate`;
    }
    return `# 1. Create a project folder
mkdir my-python-project && cd my-python-project

# 2. Create an isolated virtual environment named .venv
python3 -m venv .venv

# 3. Activate it
source .venv/bin/activate

# Your prompt should now start with (.venv)
# To exit the environment later, run:
deactivate`;
  }, [os]);

  const packagesCommand = useMemo(() => {
    const pkgs = selectedPackages.length > 0 ? selectedPackages.join(' ') : 'pytest';
    return `# Make sure (.venv) is active, then install packages:
python -m pip install --upgrade pip
python -m pip install ${pkgs}

# Save exact versions for collaborators or Git:
python -m pip freeze > requirements.txt

# Recreate the same environment later:
python -m pip install -r requirements.txt`;
  }, [selectedPackages]);

  const uvWorkflowCommand = useMemo(() => {
    const pkgs = selectedPackages.length > 0 ? selectedPackages.join(' ') : 'pytest';
    return `# Modern all-in-one workflow using uv (creates .venv + pyproject.toml automatically)
uv init my-python-project
cd my-python-project
uv add ${pkgs}
uv run hello.py`;
  }, [selectedPackages]);

  const smokeTestScript = useMemo(() => {
    const checkImports = selectedPackages
      .filter((p) => p !== 'ruff')
      .map((p) => `'${p}'`)
      .join(', ');
    return `# Save as hello.py inside your project folder and run: ${pythonCmd === 'py' ? 'python' : 'python'} hello.py
import importlib
import sys

print("Python version:", sys.version.split()[0])
print("Active interpreter:", sys.executable)

for pkg in [${checkImports || "'json', 'sqlite3'"}]:
    try:
        mod = importlib.import_module(pkg)
        ver = getattr(mod, "__version__", "installed")
        print(f"  [OK] {pkg} ({ver})")
    except ImportError:
        print(f"  [--] {pkg} (not installed yet)")`;
  }, [selectedPackages, pythonCmd]);

  const troubleshootingItems = useMemo(() => {
    if (os === 'windows') {
      return [
        {
          issue: 'PowerShell says "running scripts is disabled on this system"',
          fix: 'Run `Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser` once in PowerShell, then re-run `.\\.venv\\Scripts\\Activate.ps1`. Alternatively, in Command Prompt (`cmd`), run `.venv\\Scripts\\activate.bat`.',
        },
        {
          issue: 'Typing `python` opens the Microsoft Store instead of Python',
          fix: 'Open Windows Settings → Apps → Advanced app settings → App execution aliases, and turn OFF the aliases for `python.exe` and `python3.exe`. You can also always use the official Windows launcher `py`.',
        },
        {
          issue: '`python` is not recognized as an internal or external command',
          fix: 'Re-run the Python installer, click Modify, and enable "Add Python to environment variables" (PATH), then open a brand-new PowerShell window.',
        },
      ];
    }
    if (os === 'macos') {
      return [
        {
          issue: '`brew: command not found` on Apple Silicon (M1/M2/M3/M4)',
          fix: 'Add Homebrew to your shell profile by running `echo \'eval "$(/opt/homebrew/bin/brew shellenv)"\' >> ~/.zprofile && eval "$(/opt/homebrew/bin/brew shellenv)"`.',
        },
        {
          issue: '`xcrun: error: invalid active developer path` when running Python tools',
          fix: 'Install Apple Command Line Tools by running `xcode-select --install` in Terminal.',
        },
        {
          issue: 'SSL certificate verification errors with the python.org installer',
          fix: 'Open Finder → Applications → Python 3.12 and double-click `Install Certificates.command`.',
        },
      ];
    }
    return [
      {
        issue: '`error: externally-managed-environment` (PEP 668) when running `pip install`',
        fix: 'Modern Debian, Ubuntu, and Fedora protect system Python packages. Always create and activate a project virtual environment (`python3 -m venv .venv && source .venv/bin/activate`) before installing packages with `pip`.',
      },
      {
        issue: '`ensurepip is not available` when creating a venv on Ubuntu/Debian',
        fix: 'Install the venv module via `sudo apt install -y python3-venv` (or `python3.12-venv` for a specific version), remove the broken `.venv` folder, and run `python3 -m venv .venv` again.',
      },
      {
        issue: '`python: command not found` even though Python is installed',
        fix: 'Linux distros name the binary `python3` outside virtual environments. Once you activate `.venv`, both `python` and `python3` point to your virtual environment automatically.',
      },
    ];
  }, [os]);

  const progressPct = Math.round((completedSteps.length / CHECKLIST_STEPS.length) * 100);

  return (
    <main className="flex-1 overflow-y-auto">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
        {/* Hero Banner */}
        <section className="border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 text-xs font-semibold bg-[var(--run-soft)] text-[var(--run)]">
                <Laptop className="w-3.5 h-3.5" />
                <span>Local Computer Setup · Windows, macOS &amp; Linux</span>
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--ink)]">
                Configure Python on Your Computer
              </h1>
              <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
                PyCraft lets you learn immediately in the browser, and when you are ready to
                build standalone apps, automate files, or push projects to GitHub, follow this
                step-by-step guide to set up a clean local Python 3.12+ workflow.
              </p>
            </div>

            {/* Setup Checklist Progress Card */}
            <div className="border border-[var(--border)] bg-[var(--bg-subtle)] p-4 min-w-[250px] space-y-2.5 shrink-0">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[var(--ink-secondary)]">
                  Setup Checklist
                </span>
                <span className="font-mono font-bold text-[var(--run)]">
                  {completedSteps.length}/{CHECKLIST_STEPS.length} ({progressPct}%)
                </span>
              </div>
              <div className="w-full h-2 bg-[var(--border)] overflow-hidden">
                <div
                  className="h-full bg-[var(--run)] transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <div className="space-y-1 pt-1">
                {CHECKLIST_STEPS.map((step) => {
                  const checked = completedSteps.includes(step.id);
                  return (
                    <button
                      key={step.id}
                      type="button"
                      onClick={() => toggleStep(step.id)}
                      className="w-full text-left flex items-center gap-2 text-xs py-0.5 text-[var(--ink-secondary)] hover:text-[var(--ink)] cursor-pointer"
                    >
                      {checked ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-[var(--run)] shrink-0" />
                      ) : (
                        <Circle className="w-3.5 h-3.5 text-[var(--ink-muted)] shrink-0" />
                      )}
                      <span className={checked ? 'line-through opacity-60' : ''}>
                        {step.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* OS Selector Tabs */}
          <div className="pt-2 flex flex-wrap items-center gap-2" role="tablist" aria-label="Operating system">
            {OS_TABS.map((tab) => {
              const active = os === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setOs(tab.id)}
                  className={`px-4 py-2 text-sm font-semibold flex items-center gap-2 border transition-all cursor-pointer ${
                    active
                      ? 'bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)]'
                      : 'bg-[var(--surface)] text-[var(--ink-secondary)] border-[var(--border)] hover:border-[var(--accent-border)]'
                  }`}
                >
                  <Terminal className="w-4 h-4" />
                  <span>{tab.label}</span>
                  <span
                    className={`text-[11px] font-normal px-1.5 py-0.2 rounded ${
                      active
                        ? 'bg-white/20 text-white'
                        : 'bg-[var(--bg-subtle)] text-[var(--ink-muted)]'
                    }`}
                  >
                    {tab.shell}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Step 1: Install Python */}
        <section className="border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="w-7 h-7 font-mono text-xs font-bold flex items-center justify-center shrink-0 bg-[var(--accent)] text-[var(--accent-ink)]">
                1
              </span>
              <div>
                <h2 className="text-base font-semibold text-[var(--ink)]">
                  Install Python 3.12+ on{' '}
                  {os === 'windows' ? 'Windows' : os === 'macos' ? 'macOS' : 'Linux'}
                </h2>
                <p className="text-xs text-[var(--ink-muted)]">
                  Choose the standard package manager for your platform or download from python.org.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => toggleStep('install')}
              className={`px-2.5 py-1 text-xs font-medium border shrink-0 transition-colors cursor-pointer ${
                completedSteps.includes('install')
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-500/15 dark:border-emerald-500/30 dark:text-[var(--run)]'
                  : 'border-[var(--border)] text-[var(--ink-secondary)] hover:bg-[var(--surface-hover)]'
              }`}
            >
              {completedSteps.includes('install') ? 'Done' : 'Mark done'}
            </button>
          </div>

          {os === 'linux' && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-medium text-[var(--ink-muted)] mr-1">
                Distro:
              </span>
              {(
                [
                  { id: 'ubuntu', label: 'Ubuntu / Debian' },
                  { id: 'fedora', label: 'Fedora / RHEL' },
                  { id: 'arch', label: 'Arch Linux' },
                ] as const
              ).map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setDistro(d.id)}
                  className={`px-2.5 py-1 text-xs font-medium border transition-colors cursor-pointer ${
                    distro === d.id
                      ? 'bg-[var(--ink)] text-[var(--surface)] border-[var(--ink)]'
                      : 'bg-[var(--surface)] text-[var(--ink-secondary)] border-[var(--border)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>
          )}

          <CommandBlock label={installSnippet.primaryLabel} code={installSnippet.primaryCode} />

          {os === 'windows' && (
            <div className="border border-[var(--trace-border)] bg-[var(--trace-soft)] p-3.5 text-xs text-[var(--ink)] flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-[var(--trace)] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <div className="font-semibold">
                  Using the python.org graphical installer instead of winget?
                </div>
                <p className="leading-relaxed opacity-90">
                  Download the Windows 64-bit installer from{' '}
                  <a
                    href="https://www.python.org/downloads/windows/"
                    target="_blank"
                    rel="noreferrer"
                    className="underline font-medium"
                  >
                    python.org/downloads
                  </a>{' '}
                  and be sure to check{' '}
                  <strong className="font-semibold">&ldquo;Add python.exe to PATH&rdquo;</strong>{' '}
                  at the bottom of the first screen before clicking Install Now.
                </p>
              </div>
            </div>
          )}

          {os === 'macos' && (
            <div className="border border-[var(--accent-border)] bg-[var(--accent-soft)] p-3.5 text-xs text-[var(--ink)] flex items-start gap-2.5">
              <Sparkles className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <div className="font-semibold">Prefer a graphical installer?</div>
                <p className="leading-relaxed opacity-90">
                  You can also download the macOS universal installer directly from{' '}
                  <a
                    href="https://www.python.org/downloads/macos/"
                    target="_blank"
                    rel="noreferrer"
                    className="underline font-medium"
                  >
                    python.org/downloads/macos
                  </a>
                  . Avoid relying on Apple&apos;s older system{' '}
                  <code className="font-mono">/usr/bin/python3</code>.
                </p>
              </div>
            </div>
          )}

          {os === 'linux' && (
            <div className="border border-[var(--trace-border)] bg-[var(--trace-soft)] p-3.5 text-xs text-[var(--ink)] flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-[var(--trace)] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <div className="font-semibold">Never run sudo pip install</div>
                <p className="leading-relaxed opacity-90">
                  Linux uses system Python for OS tools. Keep system Python untouched and always
                  install project libraries inside a virtual environment (<code className="font-mono">.venv</code>)
                  or via <code className="font-mono">uv</code>.
                </p>
              </div>
            </div>
          )}

          <CommandBlock label={installSnippet.altLabel} code={installSnippet.altCode} />
        </section>

        {/* Step 2: Verify Installation */}
        <section className="border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="w-7 h-7 font-mono text-xs font-bold flex items-center justify-center shrink-0 bg-[var(--accent)] text-[var(--accent-ink)]">
                2
              </span>
              <div>
                <h2 className="text-base font-semibold text-[var(--ink)]">
                  Verify Your Installation
                </h2>
                <p className="text-xs text-[var(--ink-muted)]">
                  Open a fresh terminal window and confirm Python and pip respond cleanly.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => toggleStep('verify')}
              className={`px-2.5 py-1 text-xs font-medium border shrink-0 transition-colors cursor-pointer ${
                completedSteps.includes('verify')
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-500/15 dark:border-emerald-500/30 dark:text-[var(--run)]'
                  : 'border-[var(--border)] text-[var(--ink-secondary)] hover:bg-[var(--surface-hover)]'
              }`}
            >
              {completedSteps.includes('verify') ? 'Done' : 'Mark done'}
            </button>
          </div>

          <CommandBlock
            label={os === 'windows' ? 'PowerShell' : 'Terminal'}
            code={verifyCode}
          />
        </section>

        {/* Step 3: Virtual Environments */}
        <section className="border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="w-7 h-7 font-mono text-xs font-bold flex items-center justify-center shrink-0 bg-[var(--accent)] text-[var(--accent-ink)]">
                3
              </span>
              <div>
                <h2 className="text-base font-semibold text-[var(--ink)]">
                  Create &amp; Activate a Virtual Environment (<code className="font-mono">.venv</code>)
                </h2>
                <p className="text-xs text-[var(--ink-muted)]">
                  Virtual environments isolate each project&apos;s packages so upgrades in one project never break another.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => toggleStep('venv')}
              className={`px-2.5 py-1 text-xs font-medium border shrink-0 transition-colors cursor-pointer ${
                completedSteps.includes('venv')
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-500/15 dark:border-emerald-500/30 dark:text-[var(--run)]'
                  : 'border-[var(--border)] text-[var(--ink-secondary)] hover:bg-[var(--surface-hover)]'
              }`}
            >
              {completedSteps.includes('venv') ? 'Done' : 'Mark done'}
            </button>
          </div>

          <CommandBlock
            label={os === 'windows' ? 'PowerShell' : 'Terminal'}
            code={venvCode}
          />

          <p className="text-xs text-[var(--ink-muted)]">
            Remember to add <code className="px-1 py-0.5 font-mono bg-[var(--inline-code-bg)]">.venv/</code> to your <code className="px-1 py-0.5 font-mono bg-[var(--inline-code-bg)]">.gitignore</code> file so you never commit installed libraries to Git.
          </p>
        </section>

        {/* Step 4: Interactive Package Command Builder + Smoke Test */}
        <section className="border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="w-7 h-7 font-mono text-xs font-bold flex items-center justify-center shrink-0 bg-[var(--accent)] text-[var(--accent-ink)]">
                4
              </span>
              <div>
                <h2 className="text-base font-semibold text-[var(--ink)]">
                  Install Packages &amp; Run a Local Smoke Test
                </h2>
                <p className="text-xs text-[var(--ink-muted)]">
                  Toggle the libraries you want below to customize your install command and test script.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => toggleStep('packages')}
              className={`px-2.5 py-1 text-xs font-medium border shrink-0 transition-colors cursor-pointer ${
                completedSteps.includes('packages')
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-500/15 dark:border-emerald-500/30 dark:text-[var(--run)]'
                  : 'border-[var(--border)] text-[var(--ink-secondary)] hover:bg-[var(--surface-hover)]'
              }`}
            >
              {completedSteps.includes('packages') ? 'Done' : 'Mark done'}
            </button>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-semibold text-[var(--ink-secondary)] flex items-center gap-1.5">
              <Package className="w-3.5 h-3.5 text-[var(--accent)]" />
              <span>Select Packages to Install:</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {PACKAGE_OPTIONS.map((pkg) => {
                const selected = selectedPackages.includes(pkg.name);
                return (
                  <button
                    key={pkg.name}
                    type="button"
                    onClick={() => togglePackage(pkg.name)}
                    aria-pressed={selected}
                    className={`px-3 py-1.5 text-xs border transition-all flex items-center gap-1.5 cursor-pointer ${
                      selected
                        ? 'bg-[var(--accent-soft)] border-[var(--accent-border)] text-[var(--ink)] font-semibold'
                        : 'bg-[var(--bg-subtle)] border-[var(--border)] text-[var(--ink-muted)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    <span className="font-mono">{pkg.name}</span>
                    <span className="text-[10px] opacity-70 hidden sm:inline">
                      · {pkg.desc}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <CommandBlock label="Install with pip (inside active .venv)" code={packagesCommand} />
          <CommandBlock label="Or install with uv (faster modern alternative)" code={uvWorkflowCommand} />
          <CommandBlock label="hello.py — Local Verification Script" code={smokeTestScript} />
        </section>

        {/* Step 5: Editor Setup */}
        <section className="border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="w-7 h-7 font-mono text-xs font-bold flex items-center justify-center shrink-0 bg-[var(--accent)] text-[var(--accent-ink)]">
                5
              </span>
              <div>
                <h2 className="text-base font-semibold text-[var(--ink)]">
                  Configure Your Editor (VS Code / Cursor)
                </h2>
                <p className="text-xs text-[var(--ink-muted)]">
                  Connect your editor to your <code className="font-mono">.venv</code> for autocomplete, type checking, and one-click debugging.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => toggleStep('editor')}
              className={`px-2.5 py-1 text-xs font-medium border shrink-0 transition-colors cursor-pointer ${
                completedSteps.includes('editor')
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-500/15 dark:border-emerald-500/30 dark:text-[var(--run)]'
                  : 'border-[var(--border)] text-[var(--ink-secondary)] hover:bg-[var(--surface-hover)]'
              }`}
            >
              {completedSteps.includes('editor') ? 'Done' : 'Mark done'}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 text-xs">
            <div className="border border-[var(--border)] bg-[var(--bg-subtle)] p-4 space-y-1.5">
              <div className="font-semibold text-[var(--ink)]">
                1. Install Extensions
              </div>
              <p className="text-[var(--ink-muted)] leading-relaxed">
                Install the official <strong>Python</strong> extension (includes Pylance type
                analysis) and <strong>Ruff</strong> for instant linting and auto-formatting on save.
              </p>
            </div>
            <div className="border border-[var(--border)] bg-[var(--bg-subtle)] p-4 space-y-1.5">
              <div className="font-semibold text-[var(--ink)]">
                2. Select Your .venv Interpreter
              </div>
              <p className="text-[var(--ink-muted)] leading-relaxed">
                Press <kbd className="px-1.5 py-0.5 font-mono text-[11px] bg-[var(--inline-code-bg)]">{shortcutPalette}</kbd>,
                type <strong>Python: Select Interpreter</strong>, and pick the entry inside{' '}
                <code className="font-mono">.venv</code>.
              </p>
            </div>
            <div className="border border-[var(--border)] bg-[var(--bg-subtle)] p-4 space-y-1.5">
              <div className="font-semibold text-[var(--ink)]">
                3. Export from PyCraft
              </div>
              <p className="text-[var(--ink-muted)] leading-relaxed">
                Click the <strong>Download (.py)</strong> icon in any PyCraft lesson or the
                Playground, drop the file into your project folder, and run it locally with{' '}
                <code className="font-mono">python filename.py</code>.
              </p>
            </div>
          </div>
        </section>

        {/* Troubleshooting */}
        <section className="border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <Wrench className="w-5 h-5 text-[var(--trace)]" />
            <div>
              <h2 className="text-base font-semibold text-[var(--ink)]">
                Common {os === 'windows' ? 'Windows' : os === 'macos' ? 'macOS' : 'Linux'} Troubleshooting
              </h2>
              <p className="text-xs text-[var(--ink-muted)]">
                Quick fixes for the most frequent local setup snags on this OS.
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {troubleshootingItems.map((item) => (
              <div
                key={item.issue}
                className="border border-[var(--border)] bg-[var(--bg-subtle)] p-4 space-y-1.5"
              >
                <div className="text-xs font-semibold text-[var(--ink)]">
                  {renderInlineCode(item.issue)}
                </div>
                <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                  {renderInlineCode(item.fix)}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Bottom CTA back to learning */}
        <section className="border border-[var(--accent-border)] bg-[var(--accent-soft)] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-semibold text-[var(--ink)]">
              Ready to practice right now?
            </h3>
            <p className="text-xs text-[var(--ink-secondary)] mt-0.5">
              Jump back into interactive lessons or test code directly in the browser Playground.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              to="/"
              className="px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors bg-[var(--accent)] text-[var(--accent-ink)] hover:opacity-90"
            >
              <span>Browse Curriculum</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              to="/playground"
              className="px-4 py-2 border border-[var(--border-strong)] bg-[var(--surface)] hover:bg-[var(--surface-hover)] text-[var(--ink)] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
            >
              <Code2 className="w-3.5 h-3.5" />
              <span>Open Playground</span>
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
