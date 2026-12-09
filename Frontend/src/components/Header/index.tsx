import { useEffect, useRef, useState, type SyntheticEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import Container from '@/components/Container';
import styles from './style.module.css';

export default function Header() {
    const { user, logout } = useAuth();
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
                    </div>
                </div>
            </Container>
        </header>
    );
}
