import useLocale from '../../i18n/useLocale'
import { guestCopy } from './guestCopy'
import { requestGuestLogin } from './guestSession'
import Icon from '../../components/Icon'
const pageIcon = { train: 'gift', photos: 'camera', family: 'users' }
export default function GuestAccessPanel({ onNavigate, page }) {
 const c=guestCopy(useLocale())
 return <section className="guest-access-panel"><span className="guest-access-icon" aria-hidden="true"><Icon name={pageIcon[page] || 'user'} size={30}/></span><h1 tabIndex={-1}>{c.privateTitle}</h1><p>{c.privateBody}</p><button className="entry-primary" onClick={requestGuestLogin}>{c.login}</button><button className="entry-secondary" onClick={()=>onNavigate('explore')}>{c.back}</button></section>
}
