import { useState, type SyntheticEvent } from "react";
import { Navigate } from "react-router-dom";
import { errorMessage } from "@/lib/errors";
import { useAuth } from "@/context/AuthContext";
import Container from "@/components/Container";
import FormField from "@/components/FormField";
import SegmentedControl from "@/components/SegmentedControl";
import s from "./style.module.css";

// Test credentials from the backend seed script (Backend/TASKS.md). Admin
// password comes from ADMIN_PASSWORD in Backend/.env. import.meta.env.DEV is
// statically false in production builds, so this block is dead-code-eliminated.
const DEV_HINT = import.meta.env.DEV;

export default function LoginPage() {
  const { user, login } = useAuth();
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [role, setRole] = useState<"admin" | "vrijwilliger">("admin");

  if (user) return <Navigate to="/" replace />;

  async function handleSubmit(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    try {
      if (role === "admin") {
        await login({ role: "admin", name, password });
      } else {
        await login({ role: "vrijwilliger", code });
      }
    } catch (err) {
      setError(errorMessage(err, "Inloggen mislukt. Probeer het opnieuw."));
    }
  }

  return (
    <div className={s.loginMain}>
      <div className={s.fixedLogo}>
        <img src="/assets/ArletteLogo.svg" />
      </div>
      <Container>
        <form onSubmit={handleSubmit}>
          <SegmentedControl
            value={role}
            onChange={setRole}
            options={[
              { value: "admin", label: "Admin" },
              { value: "vrijwilliger", label: "Vrijwilliger" },
            ]}
          />
          <div className={s.marketingText}>
            <h1>Log in</h1>
            <span>Creëer een nieuwe ervaring</span>
          </div>
          <div className={s.textInputs}>
            {role == "admin" &&
              <>
                <FormField label="Naam" name="name" value={name} onChange={(e) => setName(e.target.value)} />
                <FormField label="Wachtwoord" name="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
              </>
              ||
              <FormField
                label="Code"
                name="code"
                // text + inputMode: type="number" would strip the leading zeros of a code like "075647"
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value)}
              />
            }
          </div>
          <button className={`btn ${s.loginBtn}`} type="submit">Inloggen</button>
          {error && <p role="alert">{error}</p>}
          {DEV_HINT && (
            <p className={s.devHint}>
              Dev-testaccounts (seed): admin — <code>Gwen</code> + ADMIN_PASSWORD (Backend/.env);
              vrijwilliger — code <code>075647</code>
            </p>
          )}
        </form>
      </Container>
      <div>
        <img src="/assets/loginBuggy.svg" />
      </div>
    </div>
  );
}
