'use client';

import { useCallback } from 'react';
import type { ModalParams } from './modal-stack.types';
import { commitHistory } from './modal-stack-history.logic';
import type { InternalModalStateContext } from './use-modal-stack-internal-state';

export function useInternalModalActions({
  internalParamsRef,
  setInternalModal,
  setInternalParams,
  syncToUrlRef,
  modalHistoryRef,
  historyIndexRef,
}: InternalModalStateContext) {

  const open = useCallback((name: string, params?: ModalParams) => {
    const newParams = params || {};
    setInternalModal(name);
    setInternalParams(newParams);
    syncToUrlRef.current(name, newParams, 'push');
    const committed = commitHistory(modalHistoryRef.current, historyIndexRef.current, { modal: name, params: newParams });
    modalHistoryRef.current = committed.history;
    historyIndexRef.current = committed.index;
  }, [setInternalModal, setInternalParams, syncToUrlRef, modalHistoryRef, historyIndexRef]);

  const replace = useCallback((name: string, params?: ModalParams) => {
    const newParams = params || {};
    setInternalModal(name);
    setInternalParams(newParams);
    syncToUrlRef.current(name, newParams, 'replace');
    const committed = commitHistory(modalHistoryRef.current, historyIndexRef.current, { modal: name, params: newParams });
    modalHistoryRef.current = committed.history;
    historyIndexRef.current = committed.index;
  }, [setInternalModal, setInternalParams, syncToUrlRef, modalHistoryRef, historyIndexRef]);

  const close = useCallback(() => {
    const prevKeys = Object.keys(internalParamsRef.current);
    if (historyIndexRef.current > 0) {
      historyIndexRef.current--;
      const prev = modalHistoryRef.current[historyIndexRef.current];
      setInternalModal(prev.modal);
      setInternalParams(prev.params);
      syncToUrlRef.current(prev.modal, prev.params, 'replace', prevKeys);
    } else {
      setInternalModal(null);
      setInternalParams({});
      syncToUrlRef.current(null, {}, 'replace', prevKeys);
      modalHistoryRef.current = [{ modal: null, params: {} }];
      historyIndexRef.current = 0;
    }
  }, [internalParamsRef, setInternalModal, setInternalParams, syncToUrlRef, modalHistoryRef, historyIndexRef]);

  const closeAll = useCallback(() => {
    const prevKeys = Object.keys(internalParamsRef.current);
    setInternalModal(null);
    setInternalParams({});
    syncToUrlRef.current(null, {}, 'replace', prevKeys);
    modalHistoryRef.current = [{ modal: null, params: {} }];
    historyIndexRef.current = 0;
  }, [internalParamsRef, setInternalModal, setInternalParams, syncToUrlRef, modalHistoryRef, historyIndexRef]);

  return { open, replace, close, closeAll };
}
