import Swal from 'sweetalert2'
import 'sweetalert2/dist/sweetalert2.min.css'

export default defineNuxtPlugin(() => {

  const Toast = Swal.mixin({
    toast: true,
    position: 'top-end',
    showConfirmButton: false,
    timer: 3000,
    timerProgressBar: true
  })

  const success = (text: string) => {
    return Toast.fire({
      icon: 'success',
      title: text
    })
  }

  const error = (text: string) => {
    return Toast.fire({
      icon: 'error',
      title: text
    })
  }

  const info = (text: string) => {
    return Toast.fire({
      icon: 'info',
      title: text
    })
  }

  const warning = (text: string) => {
    return Toast.fire({
      icon: 'warning',
      title: text
    })
  }

  return {
    provide: {
      swal: Swal,
      toast: {
        success,
        error,
        info,
        warning
      }
    }
  }
})