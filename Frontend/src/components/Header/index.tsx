import { useState, type SyntheticEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import Container from '@/components/Container';
import styles from './style.module.css';

export default function Header() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [query, setQuery] = useState("");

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
        <header className={styles.header}>
            <Container>
                <div className={styles.content}>
                    <Link to="/" aria-label="Arlette — naar start">
                        <img src="/assets/ArletteLogoPink.svg" alt="Arlette Logo" />
                    </Link>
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
