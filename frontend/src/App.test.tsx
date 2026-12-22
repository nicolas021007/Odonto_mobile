import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from './App';

describe('App', () => {
  it('renderiza a base da Fase 1 com a marca', () => {
    render(<App />);

    expect(screen.getByRole('img', { name: 'Melo Odontologia' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Melo Odontologia' })).toBeInTheDocument();
    expect(screen.getByText('Fase 1 concluída')).toBeInTheDocument();
  });
});
