import { SignUp } from "@clerk/nextjs";

export default function SignUpPage() {
  return (
    <div style={{ 
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center', 
      height: '100vh', 
      backgroundColor: 'var(--bg-dark)' 
    }}>
      <SignUp appearance={{ elements: { rootBox: { margin: "0 auto" } } }} />
    </div>
  );
}
