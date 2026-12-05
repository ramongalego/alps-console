import { Console } from './Console';
import { TenantProvider } from './tenant/TenantProvider';
import { TenantSwitcher } from './tenant/TenantSwitcher';

function App() {
  return (
    <TenantProvider>
      <header className="flex items-center justify-between border-b px-6 py-4">
        <h1 className="text-xl font-semibold">ALPS Console</h1>
        <TenantSwitcher />
      </header>
      <Console />
    </TenantProvider>
  );
}

export default App;
