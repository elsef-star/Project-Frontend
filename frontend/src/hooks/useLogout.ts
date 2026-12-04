import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { baseApi } from '@/store/api/baseApi'
import { useAppDispatch } from '@/store/hooks'
import { logout } from '@/store/slices/authSlice'

export function useLogout() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()

  return () => {
    dispatch(logout())
    dispatch(baseApi.util.resetApiState())
    toast.success('You have been signed out.')
    navigate('/')
  }
}
