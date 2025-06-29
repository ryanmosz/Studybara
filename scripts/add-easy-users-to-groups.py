#!/usr/bin/env python3
"""
Add easy test users to existing groups for better testing experience
"""

import json
import urllib.request
import urllib.error
from datetime import datetime

# Supabase configuration
SUPABASE_URL = "https://hordiavathuwzaggjuwy.supabase.co"
SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhvcmRpYXZhdGh1d3phZ2dqdXd5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTA3NTc5NTksImV4cCI6MjA2NjMzMzk1OX0.I2-RxzW6hhLqGnJ1t0SPkW6IWZTXPvxZjwlOI3X9r0U"

# Easy test users
EASY_USERS = ["a@test.com", "b@test.com", "c@test.com"]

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

def sign_in_user(email, password="123456"):
    """Sign in a user and get their token"""
    result = make_request("POST", f"{SUPABASE_URL}/auth/v1/token?grant_type=password", {
        "email": email,
        "password": password
    })
    
    if result and result.get("access_token"):
        return result["access_token"], result["user"]["id"]
    return None, None

def get_existing_groups(token):
    """Get some existing groups to join"""
    headers = {
        "apikey": SUPABASE_ANON_KEY,
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json"
    }
    
    result = make_request("GET", f"{SUPABASE_URL}/rest/v1/groups?is_direct_message=eq.false&limit=3", 
                         headers=headers)
    return result if result else []

def join_group(user_id, group_id, token):
    """Add user to a group"""
    headers = {
        "apikey": SUPABASE_ANON_KEY,
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json"
    }
    
    # Check if already a member
    existing = make_request("GET", 
                          f"{SUPABASE_URL}/rest/v1/group_members?group_id=eq.{group_id}&user_id=eq.{user_id}",
                          headers=headers)
    
    if existing and len(existing) > 0:
        return False  # Already a member
    
    # Join the group
    result = make_request("POST", f"{SUPABASE_URL}/rest/v1/group_members", {
        "group_id": group_id,
        "user_id": user_id,
        "is_admin": False
    }, headers=headers)
    
    return result is not None

def main():
    print("Adding easy test users to existing groups...")
    print("="*60)
    
    # First, get available groups using the first user
    token, user_id = sign_in_user(EASY_USERS[0])
    if not token:
        print("❌ Failed to sign in first user")
        return
    
    groups = get_existing_groups(token)
    if not groups:
        print("❌ No groups found")
        return
    
    print(f"Found {len(groups)} groups to work with:")
    for g in groups:
        print(f"  - {g['name']}")
    print()
    
    # Add easy users to groups
    for email in EASY_USERS:
        token, user_id = sign_in_user(email)
        if not token:
            print(f"❌ Failed to sign in {email}")
            continue
            
        print(f"\nAdding {email} to groups:")
        
        # Join first 2 groups (leave one for testing join functionality)
        for i, group in enumerate(groups[:2]):
            if join_group(user_id, group["id"], token):
                print(f"  ✅ Joined: {group['name']}")
            else:
                print(f"  ⏩ Already in: {group['name']}")
    
    print("\n" + "="*60)
    print("Setup complete! Easy users now have:")
    print("- Access to existing groups with messages")
    print("- Some groups they haven't joined yet (for testing)")
    print("\nReady for mobile testing! 📱")

if __name__ == "__main__":
    main() 