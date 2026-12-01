import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  createBrowserRouter,
  createHashRouter,
  RouterProvider,
  Routes,
  Route,
  Navigate,
  useLocation,
  useNavigate
} from 'react-router-dom';
import {
  HouseIcon,
  PathIcon,
  StackIcon,
  MegaphoneIcon,
  SuitcaseSimpleIcon,
  FileCodeIcon,
  FlowArrowIcon,
  BookOpenTextIcon,
  PackageIcon,
  BrainIcon,
  UserGearIcon,
  GearIcon,
  HeadsetIcon,
  FileTextIcon,
  BellRingingIcon,
  FlaskIcon
} from '@phosphor-icons/react';
import SideNav from '@@/ui/layouts/SideNav/SideNav';
import { SideNavAccount } from '@@/ui/layouts/SideNav/SideNavAccount';
import { TopBar } from '@@/ui/layouts/TopBar/TopBar';
import { BreadcrumbSlotProvider } from '@@/ui/layouts/TopBar/BreadcrumbSlot';
import { TooltipProvider } from '@@/ui/primitives/tooltip';
import { Button } from '@@/ui/primitives/button';
import { Checkbox } from '@@/ui/primitives/checkbox';
import { Label } from '@@/ui/primitives/label';
import { Dialog } from '@@/ui/primitives/dialog';
import { DialogContent } from '@@/ui/primitives/dialog';
import { DialogHeader } from '@@/ui/primitives/dialog';
import { DialogTitle } from '@@/ui/primitives/dialog';
import { DialogDescription } from '@@/ui/primitives/dialog';
import { DialogFooter } from '@@/ui/primitives/dialog';
import { Badge } from '@@/ui/primitives/badge';
import { Popover } from '@@/ui/primitives/popover';
import { PopoverContent } from '@@/ui/primitives/popover';
import { PopoverTrigger } from '@@/ui/primitives/popover';
import { Choice } from '@@/prototypes/km/components';
import { PrototypeProvider, usePrototype, ROOT, url, type ChangeMode } from '@@/prototypes/km/PrototypeContext';
import { seed } from '@@/prototypes/km/model';
import { Library } from '@@/prototypes/km/pages/Library';
import { Bases } from '@@/prototypes/km/pages/Bases';
import { Workspace } from '@@/prototypes/km/workspace/Workspace';
import { ArticlePage } from '@@/prototypes/km/pages/ArticlePage';
import { ActivityPage } from '@@/prototypes/km/pages/ActivityPage';
import { Empty } from '@@/prototypes/km/shared';
import '@@/ui/theme/shadcn.css';
function App() {
  const {
    role,
    setRole,
    mode,
    setMode,
    fail,
    setFail,
    failedBase,
    setFailedBase,
    data,
    setData,
    setFiles,
    message,
    notify
  } = usePrototype();
  const [expanded, setExpanded] = useState(true);
  const [reset, setReset] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const contextAction = (name: string) => notify(`${name} is outside this Knowledge Management prototype.`);
  const items = [
    { label: 'Home', icon: <HouseIcon />, path: '/demo/home' },
    { label: 'ACGR', icon: <PathIcon />, path: '/demo/acgr' },
    { label: 'Bulk Edit', icon: <StackIcon />, path: '/demo/bulk' },
    { label: 'Campaigns', icon: <MegaphoneIcon />, path: '/demo/campaigns' },
    { label: 'CxCases', icon: <SuitcaseSimpleIcon />, path: '/demo/cases' },
    { label: 'DFC', icon: <FileCodeIcon />, path: '/demo/dfc' },
    { label: 'Flow Insights', icon: <FlowArrowIcon />, path: '/demo/flows' },
    {
      label: 'Knowledge Management',
      icon: <BookOpenTextIcon />,
      path: ROOT,
      subItems: [
        { label: 'Articles', path: url('/articles') },
        { label: 'Knowledge Bases', path: url('/knowledge-bases') },
        { label: 'Sync Activity', path: url('/activity') }
      ]
    },
    { label: 'Open Inventory', icon: <PackageIcon />, path: '/demo/inventory' },
    { label: 'Proficiency Routing', icon: <HeadsetIcon />, path: '/demo/routing' },
    { label: 'Q in Connect', icon: <BrainIcon />, path: '/demo/qic' },
    { label: 'Workforce Management', icon: <UserGearIcon />, path: '/demo/wfm' }
  ];
  return (
    <BreadcrumbSlotProvider>
      <div className='flex h-screen min-h-0 overflow-hidden bg-(--surface-shell) text-body-primary'>
        <SideNav
          isExpanded={expanded}
          setIsExpanded={setExpanded}
          isDesktop
          activePath={location.pathname}
          items={items}
          onNavigate={(path) => {
            if (path.startsWith(ROOT)) navigate(path);
            else contextAction(items.find((item) => item.path === path)?.label ?? 'This page');
          }}
          brand={{ prefix: 'Cx', highlight: 'PORTAL', href: url() }}
          bottomItems={[{ label: 'Admin', icon: <GearIcon />, path: '/demo/admin' }]}
          footer={<SideNavAccount email='alex.morgan@pronetx.com' onSignOut={() => contextAction('Sign out')} />}
        />
        <div className='flex min-h-0 min-w-0 flex-1 flex-col'>
          <TopBar
            showEnvironmentIndicator={false}
            trailingContent={
              <div className='flex shrink-0 items-center gap-2 text-xs'>
                <Badge variant='warning'>Local prototype</Badge>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant='ghost' size='xs'>
                      <FlaskIcon aria-hidden />
                      Prototype controls
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent align='end' className='w-80 space-y-4'>
                    <h2 className='text-h5'>Prototype scenarios</h2>
                    <Choice
                      label='Viewing as'
                      value={role}
                      onChange={setRole}
                      options={[
                        { value: 'admin', label: 'CxAdmin / Operations Owner' },
                        { value: 'reader', label: 'Reader' }
                      ]}
                    />
                    <Choice
                      label='Change handling'
                      value={mode}
                      onChange={(value) => setMode(value as ChangeMode)}
                      options={['Immediate', 'Approval', 'Scheduled'].map((value) => ({ value, label: value }))}
                    />
                    <div className='flex items-center gap-2'>
                      <Checkbox id='sync-failure' checked={fail} onCheckedChange={(value) => setFail(value === true)} />
                      <Label htmlFor='sync-failure'>Simulate sync failure</Label>
                    </div>
                    <Choice
                      label='Simulate KB load failure'
                      value={failedBase || 'none'}
                      onChange={(value) => setFailedBase(value === 'none' ? '' : value)}
                      options={[
                        { value: 'none', label: 'All knowledge bases loaded' },
                        ...data.bases.map((base) => ({ value: base.id, label: `Fail: ${base.name}` }))
                      ]}
                    />
                    <p className='text-sm text-body-secondary'>
                      Sample data is stored in this browser. Uploads, approvals, synchronization and agent responses are
                      simulated.
                    </p>
                    <Button variant='secondary' onClick={() => setReset(true)}>
                      Reset sample data
                    </Button>
                  </PopoverContent>
                </Popover>
              </div>
            }
            showInstanceIndicator
            instanceName='Pronetx Demo Org'
            instanceNote='Local prototype using sample data.'
            actionButtons={[
              {
                icon: <BellRingingIcon aria-hidden />,
                ariaLabel: 'Notifications',
                tooltipContent: 'View activity',
                onClick: () => navigate(url('/activity'))
              },
              {
                icon: <FileTextIcon aria-hidden />,
                ariaLabel: 'Documentation',
                tooltipContent: 'Prototype information',
                onClick: () => notify('Local sample data only. No Connect, approval or QIC service is contacted.')
              },
              {
                icon: <HeadsetIcon aria-hidden />,
                ariaLabel: 'Support',
                tooltipContent: 'Support',
                onClick: () => contextAction('Support')
              }
            ]}
          />
          <div className='flex min-h-0 flex-1 flex-col overflow-hidden'>
            {message && (
              <div
                role='status'
                className='mx-4 mb-2 flex shrink-0 items-center justify-between gap-3 rounded-sm border border-info-200 bg-info-100 px-3 py-1 text-sm'
              >
                <span>{message}</span>
                <Button variant='ghost' size='xs' onClick={() => notify('')}>
                  Dismiss
                </Button>
              </div>
            )}
            <main className='min-h-0 flex-1'>
              <Routes>
                <Route path='/' element={<Navigate to={url('/articles')} replace />} />
                <Route
                  path={ROOT}
                  element={
                    <Navigate
                      to={{ pathname: url('/articles'), search: location.search, hash: location.hash }}
                      replace
                    />
                  }
                />
                <Route path={`${ROOT}/articles`} element={<Library />} />
                <Route path={`${ROOT}/articles/new`} element={<ArticlePage />} />
                <Route path={`${ROOT}/articles/:articleId`} element={<ArticlePage />} />
                <Route path={`${ROOT}/knowledge-bases`} element={<Bases />} />
                <Route path={`${ROOT}/knowledge-bases/:kbId`} element={<Workspace />} />
                <Route path={`${ROOT}/activity`} element={<ActivityPage />} />
                <Route path='*' element={<Empty title='Page not found' />} />
              </Routes>
            </main>
          </div>
        </div>
        <Dialog open={reset} onOpenChange={setReset}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Reset sample data?</DialogTitle>
              <DialogDescription>Your local prototype changes and uploaded files will be removed.</DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant='secondary' onClick={() => setReset(false)}>
                Cancel
              </Button>
              <Button
                onClick={() => {
                  setData(seed());
                  setFiles({});
                  setFailedBase('');
                  setFail(false);
                  setMode('Immediate');
                  setReset(false);
                  navigate(url());
                  notify('Sample data reset.');
                }}
              >
                Reset sample data
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </BreadcrumbSlotProvider>
  );
}
const createRouter = import.meta.env.VITE_ROUTER_MODE === 'hash' ? createHashRouter : createBrowserRouter;
const router = createRouter([
  {
    path: '*',
    element: (
      <PrototypeProvider>
        <App />
      </PrototypeProvider>
    )
  }
]);
createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <TooltipProvider>
      <RouterProvider router={router} future={{ v7_startTransition: true }} />
    </TooltipProvider>
  </React.StrictMode>
);
