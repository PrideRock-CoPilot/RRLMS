/**
 * Breadcrumbs: src > app > App
 * Purpose: Implement the App module for this repository area.
 * Public contract: Exports the module surface used by adjacent features and callers.
 */
import { useState } from 'react';
import { RouterProvider } from 'react-router';
import { router } from './routes';
import Splash from './components/Splash';

export default function App() {
  const [showSplash, setShowSplash] = useState(true);

  return (
    <>
      {showSplash && <Splash onComplete={() => setShowSplash(false)} />}
      <RouterProvider router={router} />
    </>
  );
}
