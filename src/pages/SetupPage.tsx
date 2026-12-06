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
        className="px-1.5 py-0.5 rounded bg-slate-200/80 dark:bg-slate-800 text-blue-700 dark:text-blue-300 font-mono text-[0.92em]"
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
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-slate-950">
      <div className="px-3.5 py-2 border-b border-slate-800 bg-slate-900/90 flex items-center justify-between gap-2">
        <span className="text-[11px] font-mono text-slate-400">
          {label ?? 'Terminal'}
        </span>
        <button
          type="button"
          onClick={() => void handleCopy()}
          className="px-2 py-0.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-medium inline-flex items-center gap-1 transition-colors"
          aria-label={`Copy ${label ?? 'command'}`}
        >
          {copied ? (
            <>
              <Check className="w-3 h-3 text-emerald-400" />
              <span className="text-emerald-300">Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3 h-3" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="p-3.5 text-xs font-mono text-slate-100 overflow-x-auto leading-relaxed whitespace-pre">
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
        <section className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-gradient-to-br from-white via-emerald-50/40 to-slate-50 dark:from-slate-900 dark:via-slate-900 dark:to-emerald-950/25 p-6 sm:p-8 shadow-sm space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300">
                <Laptop className="w-3.5 h-3.5" />
                <span>Local Computer Setup · Windows, macOS &amp; Linux</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                Configure Python on Your Computer
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                PyCraft lets you learn immediately in the browser, and when you are ready to
                build standalone apps, automate files, or push projects to GitHub, follow this
                step-by-step guide to set up a clean local Python 3.12+ workflow.
              </p>
            </div>

            {/* Setup Checklist Progress Card */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-950/80 p-4 min-w-[250px] space-y-2.5 shrink-0">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  Setup Checklist
                </span>
                <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                  {completedSteps.length}/{CHECKLIST_STEPS.length} ({progressPct}%)
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-all duration-300"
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
                      className="w-full text-left flex items-center gap-2 text-xs py-0.5 text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white"
                    >
                      {checked ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      ) : (
                        <Circle className="w-3.5 h-3.5 text-slate-400 shrink-0" />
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
                  className={`px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 border transition-all ${
                    active
                      ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                      : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-blue-400 dark:hover:border-blue-500'
                  }`}
                >
                  <Terminal className="w-4 h-4" />
                  <span>{tab.label}</span>
                  <span
                    className={`text-[11px] font-normal px-1.5 py-0.2 rounded ${
                      active
                        ? 'bg-white/20 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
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
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-5 sm:p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="w-7 h-7 rounded-full bg-blue-600 text-white font-mono text-xs font-bold flex items-center justify-center shrink-0">
                1
              </span>
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Install Python 3.12+ on{' '}
                  {os === 'windows' ? 'Windows' : os === 'macos' ? 'macOS' : 'Linux'}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Choose the standard package manager for your platform or download from python.org.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => toggleStep('install')}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium border shrink-0 transition-colors ${
                completedSteps.includes('install')
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-500/15 dark:border-emerald-500/30 dark:text-emerald-300'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              {completedSteps.includes('install') ? 'Done' : 'Mark done'}
            </button>
          </div>

          {os === 'linux' && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400 mr-1">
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
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
                    distro === d.id
                      ? 'bg-slate-900 text-white border-slate-900 dark:bg-slate-100 dark:text-slate-900 dark:border-slate-100'
                      : 'bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-400'
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>
          )}

          <CommandBlock label={installSnippet.primaryLabel} code={installSnippet.primaryCode} />

          {os === 'windows' && (
            <div className="rounded-xl border border-amber-200 dark:border-amber-500/30 bg-amber-50/70 dark:bg-amber-500/10 p-3.5 text-xs text-amber-950 dark:text-amber-100 flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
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
            <div className="rounded-xl border border-blue-200 dark:border-blue-500/30 bg-blue-50/70 dark:bg-blue-500/10 p-3.5 text-xs text-blue-950 dark:text-blue-100 flex items-start gap-2.5">
              <Sparkles className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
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
            <div className="rounded-xl border border-amber-200 dark:border-amber-500/30 bg-amber-50/70 dark:bg-amber-500/10 p-3.5 text-xs text-amber-950 dark:text-amber-100 flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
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
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-5 sm:p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="w-7 h-7 rounded-full bg-blue-600 text-white font-mono text-xs font-bold flex items-center justify-center shrink-0">
                2
              </span>
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Verify Your Installation
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Open a fresh terminal window and confirm Python and pip respond cleanly.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => toggleStep('verify')}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium border shrink-0 transition-colors ${
                completedSteps.includes('verify')
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-500/15 dark:border-emerald-500/30 dark:text-emerald-300'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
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
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-5 sm:p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="w-7 h-7 rounded-full bg-blue-600 text-white font-mono text-xs font-bold flex items-center justify-center shrink-0">
                3
              </span>
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Create &amp; Activate a Virtual Environment (<code className="font-mono">.venv</code>)
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Virtual environments isolate each project&apos;s packages so upgrades in one project never break another.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => toggleStep('venv')}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium border shrink-0 transition-colors ${
                completedSteps.includes('venv')
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-500/15 dark:border-emerald-500/30 dark:text-emerald-300'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              {completedSteps.includes('venv') ? 'Done' : 'Mark done'}
            </button>
          </div>

          <CommandBlock
            label={os === 'windows' ? 'PowerShell' : 'Terminal'}
            code={venvCode}
          />

          <p className="text-xs text-slate-600 dark:text-slate-400">
            Remember to add <code className="px-1 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono">.venv/</code> to your <code className="px-1 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono">.gitignore</code> file so you never commit installed libraries to Git.
          </p>
        </section>

        {/* Step 4: Interactive Package Command Builder + Smoke Test */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-5 sm:p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="w-7 h-7 rounded-full bg-blue-600 text-white font-mono text-xs font-bold flex items-center justify-center shrink-0">
                4
              </span>
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Install Packages &amp; Run a Local Smoke Test
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Toggle the libraries you want below to customize your install command and test script.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => toggleStep('packages')}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium border shrink-0 transition-colors ${
                completedSteps.includes('packages')
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-500/15 dark:border-emerald-500/30 dark:text-emerald-300'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              {completedSteps.includes('packages') ? 'Done' : 'Mark done'}
            </button>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <Package className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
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
                    className={`px-3 py-1.5 rounded-xl text-xs border transition-all flex items-center gap-1.5 ${
                      selected
                        ? 'bg-blue-50 border-blue-300 text-blue-800 dark:bg-blue-500/15 dark:border-blue-500/40 dark:text-blue-200 font-semibold'
                        : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-400'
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
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-5 sm:p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="w-7 h-7 rounded-full bg-blue-600 text-white font-mono text-xs font-bold flex items-center justify-center shrink-0">
                5
              </span>
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Configure Your Editor (VS Code / Cursor)
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Connect your editor to your <code className="font-mono">.venv</code> for autocomplete, type checking, and one-click debugging.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => toggleStep('editor')}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium border shrink-0 transition-colors ${
                completedSteps.includes('editor')
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-500/15 dark:border-emerald-500/30 dark:text-emerald-300'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              {completedSteps.includes('editor') ? 'Done' : 'Mark done'}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 text-xs">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4 space-y-1.5">
              <div className="font-semibold text-slate-900 dark:text-white">
                1. Install Extensions
              </div>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                Install the official <strong>Python</strong> extension (includes Pylance type
                analysis) and <strong>Ruff</strong> for instant linting and auto-formatting on save.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4 space-y-1.5">
              <div className="font-semibold text-slate-900 dark:text-white">
                2. Select Your .venv Interpreter
              </div>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                Press <kbd className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 font-mono text-[11px]">{shortcutPalette}</kbd>,
                type <strong>Python: Select Interpreter</strong>, and pick the entry inside{' '}
                <code className="font-mono">.venv</code>.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4 space-y-1.5">
              <div className="font-semibold text-slate-900 dark:text-white">
                3. Export from PyCraft
              </div>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                Click the <strong>Download (.py)</strong> icon in any PyCraft lesson or the
                Playground, drop the file into your project folder, and run it locally with{' '}
                <code className="font-mono">python filename.py</code>.
              </p>
            </div>
          </div>
        </section>

        {/* Troubleshooting */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <Wrench className="w-5 h-5 text-amber-500" />
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Common {os === 'windows' ? 'Windows' : os === 'macos' ? 'macOS' : 'Linux'} Troubleshooting
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Quick fixes for the most frequent local setup snags on this OS.
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {troubleshootingItems.map((item) => (
              <div
                key={item.issue}
                className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4 space-y-1.5"
              >
                <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  {renderInlineCode(item.issue)}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {renderInlineCode(item.fix)}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Bottom CTA back to learning */}
        <section className="rounded-2xl border border-blue-200/80 dark:border-blue-500/30 bg-blue-50/50 dark:bg-blue-500/10 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Ready to practice right now?
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
              Jump back into interactive lessons or test code directly in the browser Playground.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              to="/"
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
            >
              <span>Browse Curriculum</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              to="/playground"
              className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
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
