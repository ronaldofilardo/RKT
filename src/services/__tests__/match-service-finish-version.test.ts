import { buildFinishUpdateData } from '../match-service-update-fields';

describe('buildFinishUpdateData — optimistic lock', () => {
  it('incrementa version atomicamente ao finalizar partida', () => {
    const data = buildFinishUpdateData({ isFinished: true }, 'COMPLETED', undefined, 'p-1');
    expect(data.state).toBe('FINISHED');
    expect(data.version).toEqual({ increment: 1 });
  });
});
