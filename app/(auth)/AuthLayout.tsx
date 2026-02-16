import  { ReactNode } from 'react'

const AuthLayout = ({children}: {children: ReactNode}) => {
  return (
    <div className='flex justify-center items-center pt-40'>
        {children}
    </div>
  )
}

export default AuthLayout
