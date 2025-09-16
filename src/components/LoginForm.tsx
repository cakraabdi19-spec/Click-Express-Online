import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface LoginFormProps {
  onLogin: (userType: 'admin' | 'user', userId: string) => void;
}

export const LoginForm = ({ onLogin }: LoginFormProps) => {
  const [userId, setUserId] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [fullName, setFullName] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSignUpMode, setIsSignUpMode] = useState(false);
  const [generatedId, setGeneratedId] = useState("");

  // Function to generate unique 4-digit User ID
  const generateUniqueUserId = () => {
    const registeredUsers = getRegisteredUsers();
    let newUserId;
    do {
      newUserId = Math.floor(1000 + Math.random() * 9000).toString();
    } while (registeredUsers[newUserId] || newUserId === '1111'); // Avoid admin ID
    return newUserId;
  };

  // Function to get registered users from localStorage
  const getRegisteredUsers = () => {
    try {
      const users = localStorage.getItem('registeredUsers');
      return users ? JSON.parse(users) : {};
    } catch {
      return {};
    }
  };

  // Function to save registered user to localStorage
  const saveRegisteredUser = (userId: string, password: string, phoneNumber: string, fullName: string) => {
    try {
      const users = getRegisteredUsers();
      users[userId] = {
        password: password,
        phoneNumber: phoneNumber,
        fullName: fullName,
        registeredAt: new Date().toISOString()
      };
      localStorage.setItem('registeredUsers', JSON.stringify(users));
      
      // Trigger for AdminDashboard detection
      localStorage.setItem('newPlayerRegistered', 'true');
      localStorage.setItem('lastRegisteredPlayer', JSON.stringify({
        userId: userId,
        fullName: fullName,
        phoneNumber: phoneNumber,
        timestamp: Date.now()
      }));
    } catch (error) {
      console.error('Error saving registered user:', error);
    }
  };

  // Function to handle sign up
  const handleSignUp = () => {
    setError("");
    setSuccess("");

    // Input validation
    if (!fullName || !phoneNumber || !password || !confirmPassword) {
      setError("All fields must be filled");
      return;
    }

    // Phone number format validation
    const phoneRegex = /^[0-9+\-\s()]{8,15}$/;
    if (!phoneRegex.test(phoneNumber)) {
      setError("Invalid phone number format (8-15 digits)");
      return;
    }

    // Name validation (minimum 2 characters)
    if (fullName.trim().length < 2) {
      setError("Name must be at least 2 characters");
      return;
    }

    if (password.length < 4) {
      setError("Password must be at least 4 characters");
      return;
    }

    if (password !== confirmPassword) {
      setError("Password and confirmation password do not match");
      return;
    }

    // Check if phone number is already registered
    const registeredUsers = getRegisteredUsers();
    const existingUser = Object.values(registeredUsers).find((user: any) => user.phoneNumber === phoneNumber);
    if (existingUser) {
      setError("Phone number already registered, please use another number");
      return;
    }

    // Generate unique ID for new user
    const newUserId = generateUniqueUserId();

    // Save new user
    saveRegisteredUser(newUserId, password, phoneNumber, fullName);
    
    // Reset form
    setFullName("");
    setPhoneNumber("");
    setPassword("");
    setConfirmPassword("");
    
    // Automatically return to login page after successful registration
    setSuccess(`Registration successful! Your ID: ${newUserId}`);
    setTimeout(() => {
      setIsSignUpMode(false);
      setSuccess("");
      setUserId(newUserId); // Set newly created ID to login field
    }, 2000);
  };

  const handleLogin = () => {
    setError("");
    setSuccess("");

    // Admin login
    if (userId === "1111" && password === "anakrumahan123") {
      onLogin('admin', '1111');
      return;
    }

    // Check registered users - login with name or ID
    const registeredUsers = getRegisteredUsers();
    
    // Login with ID
    if (registeredUsers[userId] && registeredUsers[userId].password === password) {
      onLogin('user', userId);
      return;
    }
    
    // Login with full name
    const userByName = Object.entries(registeredUsers).find(([id, user]: [string, any]) => 
      user.fullName.toLowerCase() === userId.toLowerCase() && user.password === password
    );
    if (userByName) {
      onLogin('user', userByName[0]); // userByName[0] is the ID
      return;
    }

    // Default user login (backward compatibility)
    if (userId === "1234" && password === "1234") {
      onLogin('user', '1234');
      return;
    }

    // Regular user login (4-digit ID except 1111) - backward compatibility
    if (userId.length === 4 && userId !== "1111" && password === "1234") {
      onLogin('user', userId);
      return;
    }

    setError("Name/ID or password incorrect");
  };

  // Function to generate random ID
  const handleGenerateRandomId = () => {
    const randomId = generateUniqueUserId();
    setUserId(randomId);
  };

  // Function to toggle mode
  const toggleMode = () => {
    setIsSignUpMode(!isSignUpMode);
    setError("");
    setSuccess("");
    setUserId("");
    setPassword("");
    setConfirmPassword("");
    setPhoneNumber("");
    setFullName("");
    setGeneratedId("");
  };

  // Function to handle ID click - return to login
  const handleIdClick = () => {
    setIsSignUpMode(false);
    setSuccess("");
    setGeneratedId("");
    setError("");
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      if (isSignUpMode) {
        handleSignUp();
      } else {
        handleLogin();
      }
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-gray-900 to-zinc-900 p-4">
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold text-primary">CLICK ONLINE EXPRESS</CardTitle>
          <CardDescription>
            {isSignUpMode ? "Create new account" : "Enter your ID and password"}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {isSignUpMode ? (
            // Sign Up Form
            <>
              <div className="space-y-2">
                <Input
                  placeholder="Full Name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  onKeyPress={handleKeyPress}
                  className="text-center"
                />
              </div>
              <div className="space-y-2">
                <Input
                  type="tel"
                  placeholder="Phone Number"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  onKeyPress={handleKeyPress}
                  className="text-center"
                />
              </div>
            </>
          ) : (
            // Login Form
            <div className="space-y-2">
              <Input
                placeholder="Name or ID"
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                onKeyPress={handleKeyPress}
                className="text-center"
              />
            </div>
          )}
          <div className="space-y-2">
            <Input
              type="password"
              placeholder={isSignUpMode ? "Password (min 4 characters)" : "Password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyPress={handleKeyPress}
              className="text-center"
            />
          </div>
          {isSignUpMode && (
            <div className="space-y-2">
              <Input
                type="password"
                placeholder="Confirm Password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                onKeyPress={handleKeyPress}
                className="text-center"
              />
            </div>
          )}
          <Button 
            variant="orange" 
            size="player" 
            className="w-full"
            onClick={isSignUpMode ? handleSignUp : handleLogin}
          >
            {isSignUpMode ? "Register" : "Login"}
          </Button>
          
          <div className="text-center">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={toggleMode}
              className="text-sm underline"
            >
              {isSignUpMode ? "Already have an account? Login here" : "Don't have an account? Register here"}
            </Button>
          </div>
          
          {error && (
            <p className="text-destructive text-sm text-center font-medium">
              {error}
            </p>
          )}
          {success && (
            <div className="text-center space-y-2">
              <p className="text-green-600 text-sm font-medium">
                {success.split('\n')[0]}
              </p>
              {generatedId && (
                <div 
                  className="bg-blue-50 border border-blue-200 rounded-lg p-3 cursor-pointer hover:bg-blue-100 transition-colors duration-200 active:scale-95"
                  onClick={handleIdClick}
                >
                  <p className="text-blue-800 text-xs font-medium mb-1">Your ID:</p>
                  <p className="text-blue-900 text-lg font-bold">{generatedId}</p>
                  <p className="text-blue-600 text-xs mt-1">📱 Click to return to login</p>
                </div>
              )}
              {success.split('\n')[1] && (
                <p className="text-green-600 text-xs">
                  {success.split('\n')[1]}
                </p>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};