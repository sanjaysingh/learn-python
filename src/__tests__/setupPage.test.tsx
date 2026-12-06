import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { SetupPage } from '../pages/SetupPage';

describe('SetupPage', () => {
  it('switches instructions across Windows, macOS, and Linux distros', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <SetupPage />
      </MemoryRouter>,
    );

    expect(screen.getByText('Configure Python on Your Computer')).toBeInTheDocument();

    // Windows tab
    await user.click(screen.getByRole('tab', { name: /Windows/i }));
    expect(screen.getByText(/winget install -e --id Python\.Python\.3\.12/)).toBeInTheDocument();
    expect(screen.getAllByText(/Activate\.ps1/).length).toBeGreaterThanOrEqual(1);

    // macOS tab
    await user.click(screen.getByRole('tab', { name: /macOS/i }));
    expect(screen.getByText(/brew install python@3\.12/)).toBeInTheDocument();
    expect(screen.getByText(/source \.venv\/bin\/activate/)).toBeInTheDocument();

    // Linux tab + distro switcher
    await user.click(screen.getByRole('tab', { name: /Linux/i }));
    expect(screen.getByText(/sudo apt install -y python3 python3-pip python3-venv/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Fedora \/ RHEL/i }));
    expect(screen.getByText(/sudo dnf install -y python3 python3-pip/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Arch Linux/i }));
    expect(screen.getByText(/sudo pacman -Syu python python-pip/)).toBeInTheDocument();
  });

  it('dynamically updates pip/uv package commands and checklist progress', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <SetupPage />
      </MemoryRouter>,
    );

    // Toggle fastapi on
    await user.click(screen.getByRole('button', { name: /fastapi/i }));
    expect(screen.getByText(/python -m pip install numpy pandas matplotlib pytest fastapi/)).toBeInTheDocument();

    // Mark first checklist item complete
    await user.click(screen.getByRole('button', { name: /Install Python 3\.12\+/i }));
    expect(screen.getByText('1/5 (20%)')).toBeInTheDocument();
  });
});
