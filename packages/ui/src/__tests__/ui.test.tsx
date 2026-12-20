import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  Accordion,
  AgentCard,
  ApprovalSlot,
  BrandProvider,
  Button,
  CodeBlock,
  CommandPalette,
  Drawer,
  Dropdown,
  Icon,
  LookPicker,
  Modal,
  SiteHeader,
  Tabs,
  Thinking,
  ToastStack,
  ToolCall,
} from '../index.js';

afterEach(() => {
  cleanup();
});

describe('@codepawlhq/ui core primitives', () => {
  it('renders BrandProvider, SiteHeader, Button, Icon, and ToastStack', () => {
    render(
      <BrandProvider defaultTheme="dark">
        <SiteHeader
          brand={<span>codepawl</span>}
          nav={<a href="#docs">Docs</a>}
          actions={<Button variant="primary" size="sm">Open</Button>}
        />
        <Icon name="i-spark" />
        <ToastStack />
      </BrandProvider>,
    );

    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(document.body.classList.contains('brand')).toBe(true);
    expect(screen.getByText('codepawl')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Open' }).className).toContain('brand-button primary sm');
    expect(screen.getByRole('status')).toBeTruthy();
  });

  it('switches Tabs and toggles Accordion', () => {
    render(
      <div>
        <Tabs
          items={[
            { id: 'one', label: 'First', content: 'Panel one' },
            { id: 'two', label: 'Second', content: 'Panel two' },
          ]}
        />
        <Accordion
          items={[
            { id: 'faq-1', title: 'How does sync work?', content: 'Use codepawl-theme sync.' },
          ]}
        />
      </div>,
    );

    expect(screen.getByText('Panel one')).toBeTruthy();
    fireEvent.click(screen.getByRole('tab', { name: 'Second' }));
    expect(screen.getByText('Panel two')).toBeTruthy();

    const trigger = screen.getByRole('button', { name: 'How does sync work?' });
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    fireEvent.click(trigger);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
  });

  it('opens Dropdown, selects item, and closes on selection', () => {
    const onChange = vi.fn();
    render(
      <Dropdown
        mode="select"
        label="Format"
        value="glb"
        onChange={onChange}
        items={[
          { id: 'glb', label: 'GLB' },
          { id: 'mp4', label: 'MP4' },
        ]}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'GLB' }));
    fireEvent.click(screen.getByRole('option', { name: 'MP4' }));
    expect(onChange).toHaveBeenCalledWith('mp4');
  });

  it('closes Modal and Drawer on close button', () => {
    const closeModal = vi.fn();
    const closeDrawer = vi.fn();
    render(
      <div>
        <Modal open onClose={closeModal} title="Export scene">
          Body
        </Modal>
        <Drawer open onClose={closeDrawer} title="Details">
          Sheet
        </Drawer>
      </div>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Close modal' }));
    fireEvent.click(screen.getByRole('button', { name: 'Close drawer' }));
    expect(closeModal).toHaveBeenCalledTimes(1);
    expect(closeDrawer).toHaveBeenCalledTimes(1);
  });

  it('filters CommandPalette items and runs selected command', () => {
    const run = vi.fn();
    const onOpenChange = vi.fn();
    render(
      <CommandPalette
        open
        onOpenChange={onOpenChange}
        items={[
          { id: 'docs', label: 'Open docs', onSelect: run },
          { id: 'theme', label: 'Switch theme', onSelect: vi.fn() },
        ]}
      />,
    );

    fireEvent.change(screen.getByPlaceholderText('Search commands...'), { target: { value: 'docs' } });
    expect(screen.queryByText('Switch theme')).toBeNull();
    fireEvent.click(screen.getByRole('option', { name: 'Open docs' }));
    expect(run).toHaveBeenCalledTimes(1);
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('renders CodeBlock and AI agent primitives with approval and look picker', () => {
    const onApprove = vi.fn();
    const onLookChange = vi.fn();
    render(
      <AgentCard>
        <Thinking state="working" label="Analyzing scene" />
        <ToolCall name="scene_inspect" duration="42ms" payload="12 meshes" />
        <ApprovalSlot title="Apply lighting" onApprove={onApprove} />
        <CodeBlock code={'const x = 1;\nconst y = 2;'} lineStates={[{ line: 1, kind: 'active' }]} />
        <LookPicker
          onChange={onLookChange}
          options={[
            { id: 'a', title: 'Soft Mist' },
            { id: 'b', title: 'Crisp Glass' },
          ]}
        />
      </AgentCard>,
    );

    expect(screen.getByText('Analyzing scene')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /scene_inspect/ }));
    expect(screen.getByText('12 meshes')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Approve' }));
    expect(onApprove).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('radio', { name: /Crisp Glass/ }));
    expect(onLookChange).toHaveBeenCalledWith('b');
  });
});
