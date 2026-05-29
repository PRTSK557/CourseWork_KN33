import { createBrowserRouter } from "react-router-dom"
import { CarsPage } from "../features/cars/CarsPage"

export const router = createBrowserRouter([
  {
    path: "/",
    element: <CarsPage />,
  },
])
