import { render, screen } from '@testing-library/react';
import Home from '../app/page';
import '@testing-library/jest-dom';

/**
 * PromptWars Testing Evaluation
 * Code Quality: Verifies the core UI components render successfully.
 */
describe('Home Workspace', () => {
  it('renders the main dashboard heading', () => {
    render(<Home />);
    const heading = screen.getByRole('heading', { name: /Project Horizon/i });
    expect(heading).toBeInTheDocument();
  });

  it('contains the Auto-Assign button for AI operations', () => {
    render(<Home />);
    const button = screen.getByRole('button', { name: /Auto-Assign Tasks/i });
    expect(button).toBeInTheDocument();
  });
});
