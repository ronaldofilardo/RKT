import React from 'react';

export const mockPush = jest.fn();

export const mockAthletes = [
  {
    id: 'p1',
    name: 'Eduardo',
    gender: 'MALE',
    birthDate: '2010-03-15',
    age: 15,
    dominance: 'RIGHT',
    backhand: 'ONE_HANDED',
    rankings: {
      ESTADUAL: { category: '15-16', class: '4ªMA', position: 3 },
    },
  },
  {
    id: 'p2',
    name: 'Maria',
    gender: 'FEMALE',
    birthDate: '2008-07-22',
    age: 17,
    dominance: 'LEFT',
    backhand: 'TWO_HANDED',
    rankings: {
      CBT: { category: '17-18', position: 5 },
      ITF: { category: '17-18', class: 'A', position: 12, juvenilePosition: 3 },
    },
  },
  {
    id: 'p3',
    name: 'João',
    gender: 'MALE',
    birthDate: '2012-01-10',
    age: 13,
    dominance: 'RIGHT',
    backhand: 'ONE_HANDED',
    rankings: null,
  },
];

export const renderEditAthleteModalMock = ({ athlete, isOpen, onClose, onSave }: any) => {
  if (!isOpen) return null;
  const name = athlete?.name || '';
  return React.createElement(
    'div',
    { 'data-testid': 'edit-athlete-modal' },
    React.createElement('h2', null, 'Editar Atleta'),
    React.createElement('input', { defaultValue: name }),
    React.createElement('button', { onClick: onClose }, 'Cancelar'),
    React.createElement('button', { onClick: () => onSave({ name }) }, 'Salvar Alterações'),
  );
};

export const renderNewAthleteModalMock = ({ isOpen, onClose, onCreated }: any) => {
  if (!isOpen) return null;
  return React.createElement(
    'div',
    { 'data-testid': 'new-athlete-modal' },
    React.createElement('h2', null, 'Novo Atleta'),
    React.createElement('button', { onClick: onClose }, 'Fechar'),
    React.createElement('button', { onClick: onCreated }, 'Criar'),
  );
};

export const editAthleteModalModuleMock = {
  __esModule: true,
  default: renderEditAthleteModalMock,
  EditAthleteModal: renderEditAthleteModalMock,
};

export const newAthleteModalModuleMock = {
  __esModule: true,
  default: renderNewAthleteModalMock,
  NewAthleteModal: renderNewAthleteModalMock,
};

export const ageLabel = (birthDate: string): string => {
  const [y, m, d] = birthDate.split('-').map(Number);
  const today = new Date();
  const beforeBirthday =
    today.getMonth() + 1 < m || (today.getMonth() + 1 === m && today.getDate() < d);
  return `${today.getFullYear() - y - Number(beforeBirthday)} anos`;
};

export class SessionStorageMock {
  private store: Map<string, string>;
  private original: Storage;

  constructor(initialData: Record<string, string> = {}) {
    this.store = new Map(Object.entries(initialData));
    this.original = global.sessionStorage;
  }

  install() {
    Object.defineProperty(global, 'sessionStorage', {
      value: {
        getItem: (key: string) => this.store.get(key) ?? null,
        setItem: (key: string, value: string) => this.store.set(key, value),
        removeItem: (key: string) => this.store.delete(key),
        clear: () => this.store.clear(),
        get length() { return this.store.size; },
        key: (index: number) => Array.from(this.store.keys())[index] ?? null,
      },
      writable: true,
    });
  }

  uninstall() {
    Object.defineProperty(global, 'sessionStorage', { value: this.original, writable: true });
  }

  setItem(key: string, value: string) {
    this.store.set(key, value);
  }

  removeItem(key: string) {
    this.store.delete(key);
  }
}

export const defaultAuthStorage = () =>
  new SessionStorageMock({
    access_token: 'mock-token-123',
    user_id: 'user-456',
    user_role: 'ADMIN',
  });
