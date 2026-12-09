import { useEffect, useRef, useState, type SyntheticEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { cartBadgeLabel } from '@/lib/rental';
import Container from '@/components/Container';
import styles from './style.module.css';

export default function Header() {
    const { user, logout } = useAuth();
    const { count } = useCart();
    const badge = cartBadgeLabel(count);
    const navigate = useNavigate();
    // The admin pages have their own search; the catalogue search is noise there.
    const isAdmin = useLocation().pathname.startsWith("/admin");
    const [query, setQuery] = useState("");
    const headerRef = useRef<HTMLElement>(null);

    // Publish the header height so pages can fit content above the fold.
    useEffect(() => {
        const el = headerRef.current;
        if (!el) return;
        const root = document.documentElement;
        const observer = new ResizeObserver(() => {
            root.style.setProperty("--header-h", `${el.offsetHeight}px`);
        });
        observer.observe(el);
        return () => {
            observer.disconnect();
            root.style.removeProperty("--header-h");
        };
    }, []);

    function handleSearch(e: SyntheticEvent<HTMLFormElement>) {
        e.preventDefault();
        const q = query.trim();
        navigate(q ? `/catalogus?q=${encodeURIComponent(q)}` : "/catalogus");
    }

    async function handleLogout() {
        await logout();
        navigate("/login");
    }

    return (
        <header ref={headerRef} className={styles.header}>
            <Container>
                <div className={styles.content}>
                    <Link to="/" aria-label="Arlette — naar start">
                        <img src="/assets/logo_small.svg" alt="Arlette Logo" />
                    </Link>
                    {!isAdmin && (
                        <form className={styles.searchForm} onSubmit={handleSearch} role="search">
                            <input
                                type="text"
                                aria-label="Zoeken"
                                placeholder="Zoeken in Catalogus"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                            />
                            <button className={styles.btnSearch} type="submit" aria-label="Zoeken">
                                <img src="/assets/search.svg" alt="" />
                            </button>
                        </form>
                    )}
                    <div className={styles.userProfile}>
                        {user && <span>{user.firstName}</span>}
                        <button className="btnSmall" type="button" onClick={handleLogout}>
                            Log out
                        </button>
                        {!isAdmin && (
                            <Link
                                className={styles.cart}
                                to="/winkelwagen"
                                aria-label={count ? `Winkelwagen, ${count} ${count === 1 ? "buggy" : "buggy's"}` : "Winkelwagen, leeg"}
                            >
                                <svg viewBox="0 0 24 24" aria-hidden="true">
                                    <path d="M7 18c-1.1 0-1.99.9-1.99 2S5.9 22 7 22s2-.9 2-2-.9-2-2-2zM1 2v2h2l3.6 7.59-1.35 2.45c-.16.28-.25.61-.25.96 0 1.1.9 2 2 2h12v-2H7.42c-.14 0-.25-.11-.25-.25l.03-.12.9-1.63h7.45c.75 0 1.41-.41 1.75-1.03l3.58-6.49A1.003 1.003 0 0 0 20 4H5.21l-.94-2H1zm16 16c-1.1 0-1.99.9-1.99 2s.89 2 1.99 2 2-.9 2-2-.9-2-2-2z" />
                                </svg>
                                {badge && <span className={styles.badge} aria-hidden="true">{badge}</span>}
                            </Link>
                        )}
                    </div>
                </div>
            </Container>
        </header>
    );
}
