//This main layout adds padding to the top of all pages in the (main) folder to accommodate the fixed header.

const MainLayout = ({children}: {children: React.ReactNode}) => {
  return (
    <div className="pt-10">
      {children}
    </div>
  )
}

export default MainLayout