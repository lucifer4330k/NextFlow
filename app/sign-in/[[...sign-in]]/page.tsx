import { SignIn } from "@clerk/nextjs";

export default function SignInPage() {
  return (
    <div style={{ 
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center', 
      height: '100vh', 
      backgroundColor: 'var(--bg-dark)' 
    }}>
      <SignIn appearance={{ elements: { rootBox: { margin: "0 auto" } } }} />
    </div>
  );
}
