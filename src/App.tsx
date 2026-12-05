import { TenantProvider } from './tenant/TenantProvider';
import { TenantSwitcher } from './tenant/TenantSwitcher';

function App() {
  return (
    <TenantProvider>
      <header>
        <h1>ALPS Console</h1>
        <TenantSwitcher />
      </header>
    </TenantProvider>
  );
}

export default App;
