// Validated Stage-First Canvas layout (Variant B) retained on main; prototype variants archived on prototype/ui-variants.
import { usePrototypeState } from './prototype/usePrototypeState';
import { VariantB } from './prototype/VariantB';

export default function App() {
  const store = usePrototypeState();
  return <VariantB store={store} />;
}
