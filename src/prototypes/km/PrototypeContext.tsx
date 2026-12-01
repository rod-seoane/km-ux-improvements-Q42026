import {
  createContext,
  useContext,
  useEffect,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction
} from 'react';
import { seed, type PrototypeState, type Article } from '@@/prototypes/km/model';
export const ROOT = '/km-prototype.html';
export const url = (path = '') => `${ROOT}${path}`;
export const STORE = 'cxportal-km-prototype-v2';
export type ChangeMode = 'Immediate' | 'Approval' | 'Scheduled';
interface PrototypeContextValue {
  data: PrototypeState;
  setData: Dispatch<SetStateAction<PrototypeState>>;
  admin: boolean;
  setRole: (role: string) => void;
  role: string;
  mode: ChangeMode;
  setMode: (mode: ChangeMode) => void;
  fail: boolean;
  setFail: (value: boolean) => void;
  failedBase: string;
  setFailedBase: (value: string) => void;
  message: string;
  notify: (message: string) => void;
  files: Record<string, File>;
  setFiles: Dispatch<SetStateAction<Record<string, File>>>;
  baseListContext: string;
  setBaseListContext: (value: string) => void;
  listContext: string;
  setListContext: (value: string) => void;
}
const Context = createContext<PrototypeContextValue>(null as unknown as PrototypeContextValue);
function load(): PrototypeState {
  try {
    const data = JSON.parse(localStorage.getItem(STORE) ?? 'null');
    if (data?.articles && data?.bases && data?.activity) return data;
  } catch {
    /* A fresh fixture set remains usable when browser storage is unavailable. */
  }
  return seed();
}
export function PrototypeProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState(load);
  const [role, setRole] = useState('admin');
  const [mode, setMode] = useState<ChangeMode>('Immediate');
  const [fail, setFail] = useState(false);
  const [failedBase, setFailedBase] = useState('');
  const [message, notify] = useState('');
  const [files, setFiles] = useState<Record<string, File>>({});
  const [listContext, setListContext] = useState('');
  const [baseListContext, setBaseListContext] = useState(url('/knowledge-bases'));
  useEffect(() => {
    try {
      localStorage.setItem(STORE, JSON.stringify(data));
    } catch {
      notify('Browser storage is full. Changes are available for this session only.');
    }
  }, [data]);
  return (
    <Context.Provider
      value={{
        data,
        setData,
        admin: role === 'admin',
        role,
        setRole,
        mode,
        setMode,
        fail,
        setFail,
        failedBase,
        setFailedBase,
        message,
        notify,
        files,
        setFiles,
        baseListContext,
        setBaseListContext,
        listContext,
        setListContext
      }}
    >
      {children}
    </Context.Provider>
  );
}
export const usePrototype = () => useContext(Context);
export const emptyArticle = (kbId: string): Article => ({
  id: crypto.randomUUID(),
  kbId,
  name: '',
  content: '',
  tags: {},
  format: 'TXT',
  flow: '',
  size: 0,
  author: 'You',
  created: new Date().toISOString(),
  updated: new Date().toISOString(),
  syncState: 'Not confirmed',
  versions: []
});

export const articleListPath = (context: string, kbId = '') =>
  context === ROOT || context.startsWith(ROOT + '?') || context.startsWith(ROOT + '/')
    ? context
    : url(context ? `?${context}` : kbId ? `?kb=${kbId}` : '');

export function changeRequestPath(context: string, kbId: string, status: 'Awaiting approval' | 'Scheduled') {
  if (context.startsWith(ROOT + '/knowledge-bases/')) {
    const [pathname, search = ''] = context.split('?');
    const params = new URLSearchParams(search);
    params.set('tab', 'changes');
    params.set('status', status);
    return pathname + '?' + params.toString();
  }
  return url(`/activity?kb=${encodeURIComponent(kbId)}&status=${encodeURIComponent(status)}`);
}
