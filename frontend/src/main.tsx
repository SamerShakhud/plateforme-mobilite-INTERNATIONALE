import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router'

import './index.css'
import { WishesProvider } from './context/WishesProvider'
import { router } from './router'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <WishesProvider>
      <RouterProvider router={router} />
    </WishesProvider>
  </StrictMode>,
)
