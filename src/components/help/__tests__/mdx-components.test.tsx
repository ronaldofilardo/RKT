/**
 * @jest-environment jsdom
 */
import { render, screen } from '@testing-library/react';
import { useMDXComponents } from '@/mdx-components';

describe('useMDXComponents (tabelas e primitivos Academy)', () => {
  it('registra todos os elementos de tabela semânticos', () => {
    const components = useMDXComponents();
    expect(components.table).toBeDefined();
    expect(components.thead).toBeDefined();
    expect(components.tbody).toBeDefined();
    expect(components.tr).toBeDefined();
    expect(components.th).toBeDefined();
    expect(components.td).toBeDefined();
  });

  it('renderiza estrutura de tabela com wrapper responsivo e classes semânticas', () => {
    const { table: Table, thead: Thead, tbody: Tbody, tr: Tr, th: Th, td: Td } = useMDXComponents();

    render(
      <Table>
        <Thead>
          <Tr>
            <Th>Termo</Th>
            <Th>Significado</Th>
          </Tr>
        </Thead>
        <Tbody>
          <Tr>
            <Td>Atleta</Td>
            <Td>Perfil de quem joga</Td>
          </Tr>
        </Tbody>
      </Table>,
    );

    expect(screen.getByRole('table')).toBeInTheDocument();
    expect(screen.getByText('Termo')).toBeInTheDocument();
    expect(screen.getByText('Atleta')).toBeInTheDocument();
    expect(screen.getByRole('table').parentElement).toHaveClass('overflow-x-auto');
  });

  it('renderiza Callout com role note, título e conteúdo', () => {
    const { Callout } = useMDXComponents();
    render(
      <Callout tone="warn" title="Cuidado">
        Verifique o vínculo antes de continuar.
      </Callout>,
    );
    expect(screen.getByRole('note', { name: 'Cuidado' })).toBeInTheDocument();
    expect(screen.getByText('Verifique o vínculo antes de continuar.')).toBeInTheDocument();
  });

  it('renderiza Steps e Step com número, título e descrição', () => {
    const { Steps, Step } = useMDXComponents();
    render(
      <Steps>
        <Step number={1} title="Cadastrar treinador">
          Informe nome e e-mail.
        </Step>
      </Steps>,
    );
    expect(screen.getByRole('list')).toBeInTheDocument();
    expect(screen.getByText('1')).toBeInTheDocument();
    expect(screen.getByText('Cadastrar treinador')).toBeInTheDocument();
    expect(screen.getByText('Informe nome e e-mail.')).toBeInTheDocument();
  });

  it('renderiza Pill com texto fornecido', () => {
    const { Pill } = useMDXComponents();
    render(<Pill tone="soon">Em breve</Pill>);
    expect(screen.getByText('Em breve')).toBeInTheDocument();
  });

  it('renderiza Snap pendente com descrição e legenda', () => {
    const { Snap } = useMDXComponents();
    render(<Snap src="/images/academy/teste.png" alt="Tela de teste" caption="Legenda da tela" pending />);
    expect(screen.getByText('Tela de teste')).toBeInTheDocument();
    expect(screen.getByText('Print da tela em preparação')).toBeInTheDocument();
    expect(screen.getByText('Legenda da tela')).toBeInTheDocument();
  });

  it('renderiza Snap com imagem quando disponível', () => {
    const { Snap } = useMDXComponents();
    render(<Snap src="/images/academy/teste.png" alt="Tela real" width={800} height={450} />);
    expect(screen.getByRole('img', { name: 'Tela real' })).toBeInTheDocument();
  });
});
