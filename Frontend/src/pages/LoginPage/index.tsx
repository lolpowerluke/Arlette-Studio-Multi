import { useState, type SyntheticEvent } from "react";
import { Navigate } from "react-router-dom";
import { errorMessage } from "@/lib/errors";
import { useAuth } from "@/context/AuthContext";
import FormField from "@/components/FormField";
import SegmentedControl from "@/components/SegmentedControl";
import Footer from "@/components/Footer";
import ErrorText from "@/components/ErrorText";
import s from "./style.module.css";

export default function LoginPage() {
  const { user, login } = useAuth();
  const [email, setEmail] = useState("");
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
        await login({ role: "admin", email, password });
      } else {
        await login({ role: "vrijwilliger", code });
      }
    } catch (err) {
      setError(errorMessage(err, "Inloggen mislukt. Probeer het opnieuw."));
    }
  }

  return (
    <div className={s.loginMain}>
      <img className={s.logo} src="/assets/logo_small.svg" alt="" />
      <form className={s.card} onSubmit={handleSubmit}>
        <SegmentedControl
          aria-label="Inloggen als"
          value={role}
          onChange={setRole}
          options={[
            { value: "admin", label: "Medewerker" }, // admins and techniekers: the account decides the role
            { value: "vrijwilliger", label: "Vrijwilliger" },
          ]}
        />
        <div className={s.marketingText}>
          <h1>Log in</h1>
        </div>
        <div className={s.textInputs}>
          {role === "admin" ? (
            <>
              {/* dev: plain text so the "tech" dev login passes the browser check */}
              <FormField label="E-mailadres" name="email" type={import.meta.env.DEV ? "text" : "email"} autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} />
              <FormField label="Wachtwoord" name="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
            </>
          ) : (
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
          )}
        </div>
        <button className={`btn ${s.loginBtn}`} type="submit">Inloggen</button>
        <ErrorText className={s.error}>{error}</ErrorText>
      </form>
      <img className={s.illustration} src="/assets/loginBuggy.svg" alt="" />
      <Footer className={s.footer} />
    </div>
  );
}
