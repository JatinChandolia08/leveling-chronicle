import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Swords, Shield, Crown, Sparkles, User } from "lucide-react";
import { FloatingCrystal } from "@/components/3d/FloatingCrystal";
import { FloatingOrb } from "@/components/3d/FloatingOrb";

const Auth = () => {
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      toast({
        title: "Email Required",
        description: "Please enter your email address.",
        variant: "destructive",
      });
      return;
    }
    setLoading(true);

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth`,
      });

      if (error) throw error;

      toast({
        title: "📧 Reset Email Sent!",
        description: "Check your inbox for the password reset link.",
      });
      setShowForgotPassword(false);
    } catch (error: any) {
      toast({
        title: "Reset Failed",
        description: error.message || "Could not send reset email. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Check if user is already logged in
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        navigate("/dashboard");
      }
    });
  }, [navigate]);

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            username: username || email.split("@")[0],
          },
          emailRedirectTo: `${window.location.origin}/dashboard`,
        },
      });

      if (error) throw error;

      if (data.user) {
        toast({
          title: "🎮 Hunter Registered!",
          description: "Your journey begins now. Welcome to the guild!",
        });
        navigate("/dashboard");
      }
    } catch (error: any) {
      let errorMessage = error.message;
      if (error.message?.includes("User already registered")) {
        errorMessage = "This email is already registered. Try logging in instead.";
      } else if (error.message?.includes("Password")) {
        errorMessage = "Password must be at least 6 characters long.";
      }
      toast({
        title: "Registration Failed",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      if (data.session) {
        toast({
          title: "🎯 Welcome Back, Hunter!",
          description: "Your adventure continues...",
        });
        navigate("/dashboard");
      }
    } catch (error: any) {
      let errorMessage = "Something went wrong. Please try again.";
      if (error.message?.includes("Invalid login credentials")) {
        errorMessage = "Wrong email or password. Make sure you're using the email you signed up with.";
      } else if (error.message?.includes("Email not confirmed")) {
        errorMessage = "Please verify your email before logging in.";
      }
      toast({
        title: "Login Failed",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-background via-background to-accent/10">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-20 w-96 h-96 bg-primary/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 right-20 w-96 h-96 bg-gold/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "1s" }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-accent/10 rounded-full blur-3xl" />
      </div>

      {/* 3D Elements */}
      <div className="absolute top-20 right-20 w-32 h-32 opacity-60">
        <FloatingCrystal />
      </div>
      <div className="absolute bottom-20 left-20 w-32 h-32 opacity-60">
        <FloatingOrb />
      </div>

      {/* Floating Icons */}
      <div className="absolute top-10 left-10 text-primary/30 animate-float">
        <Swords size={40} />
      </div>
      <div className="absolute top-40 right-10 text-gold/30 animate-float" style={{ animationDelay: "1s" }}>
        <Shield size={40} />
      </div>
      <div className="absolute bottom-20 right-40 text-accent/30 animate-float" style={{ animationDelay: "2s" }}>
        <Crown size={40} />
      </div>

      {/* Main Content */}
      <div className="relative z-10 min-h-screen flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          {/* Logo/Title */}
          <div className="text-center mb-8 animate-fade-in">
            <div className="inline-flex items-center gap-3 mb-4">
              <Sparkles className="text-primary animate-glow-pulse" size={32} />
              <h1 className="text-5xl font-game font-bold text-glow-primary anime-title">
                HUNTER'S GATE
              </h1>
              <Sparkles className="text-gold animate-glow-pulse" size={32} />
            </div>
            <p className="text-muted-foreground font-ui text-lg">
              Enter the realm of limitless potential
            </p>
          </div>

          {/* Auth Card */}
          <div className="card-anime bg-card/80 backdrop-blur-xl border-2 border-primary/20 rounded-2xl p-8 shadow-2xl">
            <Tabs defaultValue="signup" className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-6 bg-background/50">
                <TabsTrigger value="signup" className="font-ui">
                  New Hunter
                </TabsTrigger>
                <TabsTrigger value="login" className="font-ui">
                  Returning Hunter
                </TabsTrigger>
              </TabsList>

              {/* Sign Up Tab */}
              <TabsContent value="signup">
                <form onSubmit={handleSignUp} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="signup-username" className="font-ui text-foreground/80">
                      <User className="inline mr-2" size={16} />
                      Hunter Name
                    </Label>
                    <Input
                      id="signup-username"
                      type="text"
                      placeholder="Choose your hunter name"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="bg-background/50 border-primary/20 focus:border-primary transition-colors"
                      disabled={loading}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="signup-email" className="font-ui text-foreground/80">
                      Email
                    </Label>
                    <Input
                      id="signup-email"
                      type="email"
                      placeholder="your@email.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="bg-background/50 border-primary/20 focus:border-primary transition-colors"
                      required
                      disabled={loading}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="signup-password" className="font-ui text-foreground/80">
                      Password
                    </Label>
                    <Input
                      id="signup-password"
                      type="password"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="bg-background/50 border-primary/20 focus:border-primary transition-colors"
                      required
                      disabled={loading}
                    />
                  </div>

                  <Button
                    type="submit"
                    className="w-full mt-6 bg-gradient-primary text-primary-foreground hover:shadow-glow transition-all font-game"
                    disabled={loading}
                  >
                    {loading ? "AWAKENING..." : "BEGIN YOUR JOURNEY"}
                  </Button>
                </form>
              </TabsContent>

              {/* Login Tab */}
              <TabsContent value="login">
                {showForgotPassword ? (
                  <form onSubmit={handleForgotPassword} className="space-y-4">
                    <p className="text-sm text-muted-foreground mb-4">
                      Enter your email and we'll send you a reset link.
                    </p>
                    <div className="space-y-2">
                      <Label htmlFor="reset-email" className="font-ui text-foreground/80">
                        Email
                      </Label>
                      <Input
                        id="reset-email"
                        type="email"
                        placeholder="your@email.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="bg-background/50 border-primary/20 focus:border-primary transition-colors"
                        required
                        disabled={loading}
                      />
                    </div>

                    <Button
                      type="submit"
                      className="w-full mt-6 bg-gradient-primary text-primary-foreground hover:shadow-glow transition-all font-game"
                      disabled={loading}
                    >
                      {loading ? "SENDING..." : "SEND RESET LINK"}
                    </Button>

                    <Button
                      type="button"
                      variant="ghost"
                      className="w-full text-muted-foreground"
                      onClick={() => setShowForgotPassword(false)}
                    >
                      Back to Login
                    </Button>
                  </form>
                ) : (
                  <form onSubmit={handleSignIn} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="login-email" className="font-ui text-foreground/80">
                        Email
                      </Label>
                      <Input
                        id="login-email"
                        type="email"
                        placeholder="your@email.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="bg-background/50 border-primary/20 focus:border-primary transition-colors"
                        required
                        disabled={loading}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="login-password" className="font-ui text-foreground/80">
                        Password
                      </Label>
                      <Input
                        id="login-password"
                        type="password"
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="bg-background/50 border-primary/20 focus:border-primary transition-colors"
                        required
                        disabled={loading}
                      />
                    </div>

                    <button
                      type="button"
                      className="text-sm text-primary hover:underline"
                      onClick={() => setShowForgotPassword(true)}
                    >
                      Forgot password?
                    </button>

                    <Button
                      type="submit"
                      className="w-full mt-4 bg-gradient-primary text-primary-foreground hover:shadow-glow transition-all font-game"
                      disabled={loading}
                    >
                      {loading ? "ENTERING..." : "RETURN TO GUILD"}
                    </Button>
                  </form>
                )}
              </TabsContent>
            </Tabs>
          </div>

          {/* Footer */}
          <p className="text-center text-muted-foreground text-sm mt-6 font-ui">
            Join thousands of hunters on their path to greatness
          </p>
        </div>
      </div>
    </div>
  );
};

export default Auth;
