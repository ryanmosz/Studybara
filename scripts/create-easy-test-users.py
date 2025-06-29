#!/usr/bin/env python3
"""
Create test users with SHORT credentials for easy manual testing
Because typing long emails/passwords on mobile is painful!
"""

import json
import urllib.request
import urllib.parse
import urllib.error
from datetime import datetime

# Supabase configuration
SUPABASE_URL = "https://hordiavathuwzaggjuwy.supabase.co"
SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhvcmRpYXZhdGh1d3phZ2dqdXd5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTA3NTc5NTksImV4cCI6MjA2NjMzMzk1OX0.I2-RxzW6hhLqGnJ1t0SPkW6IWZTXPvxZjwlOI3X9r0U"

# SUPER SHORT test accounts for easy typing!
EASY_TEST_USERS = [
    {"email": "a@test.com", "password": "123456", "display_name": "Alice"},
    {"email": "b@test.com", "password": "123456", "display_name": "Bob"},
    {"email": "c@test.com", "password": "123456", "display_name": "Charlie"},
    {"email": "d@test.com", "password": "123456", "display_name": "Diana"},
    {"email": "e@test.com", "password": "123456", "display_name": "Eve"},
]

def make_request(method, url, data=None, headers=None):
    """Make HTTP request using urllib"""
    if headers is None:
        headers = {
            "apikey": SUPABASE_ANON_KEY,
            "Content-Type": "application/json",
            "Accept": "application/json"
        }
    
    request_data = None
    if data and method != "GET":
        request_data = json.dumps(data).encode('utf-8')
    
    req = urllib.request.Request(url, data=request_data, headers=headers, method=method)
    
    try:
        with urllib.request.urlopen(req) as response:
            response_data = response.read().decode('utf-8')
            return json.loads(response_data) if response_data else {}
    except urllib.error.HTTPError as e:
        error_body = e.read().decode('utf-8')
        print(f"HTTP {e.code}: {error_body}")
        return None

def create_easy_users():
    """Create test users with super short credentials"""
    print("Creating test users with SHORT credentials for easy typing!")
    print("="*60)
    
    created_count = 0
    
    for user_data in EASY_TEST_USERS:
        print(f"\nCreating user: {user_data['email']}")
        
        # Try to sign up
        result = make_request("POST", f"{SUPABASE_URL}/auth/v1/signup", {
            "email": user_data["email"],
            "password": user_data["password"],
            "data": {"display_name": user_data["display_name"]}
        })
        
        if result and result.get("user"):
            print(f"✅ Created: {user_data['email']} / {user_data['password']}")
            created_count += 1
        else:
            # Try to sign in if user exists
            print("User might exist, trying to sign in...")
            signin_result = make_request("POST", f"{SUPABASE_URL}/auth/v1/token?grant_type=password", {
                "email": user_data["email"],
                "password": user_data["password"]
            })
            
            if signin_result and signin_result.get("access_token"):
                print(f"✅ Already exists: {user_data['email']} / {user_data['password']}")
                created_count += 1
            else:
                print(f"❌ Failed to create or sign in: {user_data['email']}")
    
    print("\n" + "="*60)
    print(f"Setup complete! {created_count}/{len(EASY_TEST_USERS)} users ready")
    print("\n📱 Easy login credentials:")
    print("-"*30)
    for user in EASY_TEST_USERS:
        print(f"{user['display_name']}: {user['email']} / {user['password']}")
    print("-"*30)
    print("\nThese super short credentials make mobile testing much easier! 🎉")

if __name__ == "__main__":
    create_easy_users() 