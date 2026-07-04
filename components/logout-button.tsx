import { logoutAction } from '@/lib/actions/auth'

export default function LogoutButton() {
    return (
        <form action={logoutAction}>
            <button type="submit" className="text-sm underline text-gray-500">
                Sair
            </button>
        </form>
    )
}
