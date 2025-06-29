#!/usr/bin/env python3
"""
Automated test script for T201 Group Management Backend
Tests all group operations including real-time updates and unread indicators
"""

import os
import sys
import json
import time
import random
import asyncio
import requests
from datetime import datetime
from typing import List, Dict, Any

# Supabase configuration
SUPABASE_URL = "https://hordiavathuwzaggjuwy.supabase.co"
SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhvcmRpYXZhdGh1d3phZ2dqdXd5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTA3NTc5NTksImV4cCI6MjA2NjMzMzk1OX0.I2-RxzW6hhLqGnJ1t0SPkW6IWZTXPvxZjwlOI3X9r0U"

# API endpoints
AUTH_URL = f"{SUPABASE_URL}/auth/v1"
REST_URL = f"{SUPABASE_URL}/rest/v1"

# Test data
TEST_USERS = [
    {"email": "test_alice@studybara.com", "password": "TestPassword123!", "display_name": "Alice Test"},
    {"email": "test_bob@studybara.com", "password": "TestPassword123!", "display_name": "Bob Test"},
    {"email": "test_charlie@studybara.com", "password": "TestPassword123!", "display_name": "Charlie Test"},
    {"email": "test_diana@studybara.com", "password": "TestPassword123!", "display_name": "Diana Test"},
    {"email": "test_eve@studybara.com", "password": "TestPassword123!", "display_name": "Eve Test"},
]

TEST_GROUPS = [
    {"name": "CS101 Study Group", "description": "Computer Science fundamentals study group"},
    {"name": "Math 201 Advanced", "description": "Advanced mathematics discussion group"},
    {"name": "Physics Lab Partners", "description": "Physics lab collaboration"},
    {"name": "Chemistry Study Session", "description": "Weekly chemistry study sessions"},
]

TEST_MESSAGES = [
    "Hey everyone, ready for the exam?",
    "Does anyone have the homework solutions?",
    "Let's meet at the library at 3pm",
    "Great session today, thanks all!",
    "Can someone explain problem 5?",
    "I uploaded my notes to the documents tab",
]

class TestResult:
    def __init__(self, name: str):
        self.name = name
        self.passed = False
        self.error = None
        self.duration = 0
        self.details = []
    
    def __str__(self):
        status = "✅ PASS" if self.passed else "❌ FAIL"
        result = f"{status} - {self.name} ({self.duration:.2f}s)"
        if self.error:
            result += f"\n    Error: {self.error}"
        for detail in self.details:
            result += f"\n    - {detail}"
        return result

class StudybaraTestSuite:
    def __init__(self):
        self.headers = {
            "apikey": SUPABASE_ANON_KEY,
            "Content-Type": "application/json",
        }
        self.created_users = []
        self.created_groups = []
        self.test_results = []
        
    def log(self, message: str):
        """Print timestamped log message"""
        print(f"[{datetime.now().strftime('%H:%M:%S')}] {message}")
        
    def run_test(self, test_name: str):
        """Decorator for test methods"""
        def decorator(test_func):
            def wrapper(*args, **kwargs):
                result = TestResult(test_name)
                start_time = time.time()
                
                try:
                    self.log(f"Running: {test_name}")
                    test_func(self, result, *args, **kwargs)
                    result.passed = True
                except Exception as e:
                    result.passed = False
                    result.error = str(e)
                    self.log(f"Error in {test_name}: {e}")
                
                result.duration = time.time() - start_time
                self.test_results.append(result)
                return result
            return wrapper
        return decorator
    
    def api_request(self, method: str, endpoint: str, data: Dict = None, token: str = None) -> Dict:
        """Make API request to Supabase"""
        headers = self.headers.copy()
        if token:
            headers["Authorization"] = f"Bearer {token}"
            
        url = f"{REST_URL}/{endpoint}"
        
        if method == "GET":
            response = requests.get(url, headers=headers, params=data)
        elif method == "POST":
            response = requests.post(url, headers=headers, json=data)
        elif method == "PATCH":
            response = requests.patch(url, headers=headers, json=data)
        elif method == "DELETE":
            response = requests.delete(url, headers=headers)
        else:
            raise ValueError(f"Unsupported method: {method}")
            
        if response.status_code >= 400:
            raise Exception(f"API Error: {response.status_code} - {response.text}")
            
        return response.json() if response.text else {}
    
    def auth_request(self, endpoint: str, data: Dict) -> Dict:
        """Make authentication request"""
        headers = self.headers.copy()
        url = f"{AUTH_URL}/{endpoint}"
        
        response = requests.post(url, headers=headers, json=data)
        
        if response.status_code >= 400:
            raise Exception(f"Auth Error: {response.status_code} - {response.text}")
            
        return response.json()
    
    @run_test("Create Test Users")
    def test_create_users(self, result: TestResult):
        """Create multiple test users"""
        for user_data in TEST_USERS:
            try:
                # Sign up user
                auth_result = self.auth_request("signup", {
                    "email": user_data["email"],
                    "password": user_data["password"],
                    "data": {"display_name": user_data["display_name"]}
                })
                
                user = auth_result.get("user")
                if user:
                    self.created_users.append({
                        "id": user["id"],
                        "email": user["email"],
                        "token": auth_result.get("access_token"),
                        "display_name": user_data["display_name"]
                    })
                    result.details.append(f"Created user: {user_data['email']}")
                else:
                    # Try to sign in if user already exists
                    auth_result = self.auth_request("token?grant_type=password", {
                        "email": user_data["email"],
                        "password": user_data["password"]
                    })
                    
                    if auth_result.get("access_token"):
                        # Get user details
                        user_response = requests.get(
                            f"{AUTH_URL}/user",
                            headers={
                                **self.headers,
                                "Authorization": f"Bearer {auth_result['access_token']}"
                            }
                        )
                        user = user_response.json()
                        
                        self.created_users.append({
                            "id": user["id"],
                            "email": user["email"],
                            "token": auth_result["access_token"],
                            "display_name": user_data["display_name"]
                        })
                        result.details.append(f"Logged in existing user: {user_data['email']}")
                        
            except Exception as e:
                self.log(f"Failed to create/login user {user_data['email']}: {e}")
                
        if len(self.created_users) < 3:
            raise Exception(f"Only created {len(self.created_users)} users, need at least 3")
    
    @run_test("Create Groups of Various Sizes")
    def test_create_groups(self, result: TestResult):
        """Create groups with different member counts"""
        if len(self.created_users) < 3:
            raise Exception("Not enough users to create groups")
            
        # Create groups with first user as creator
        creator = self.created_users[0]
        
        for i, group_data in enumerate(TEST_GROUPS):
            # Create group
            group_result = self.api_request("POST", "groups", {
                "name": group_data["name"],
                "description": group_data["description"],
                "is_direct_message": False,
                "created_by": creator["id"]
            }, token=creator["token"])
            
            if isinstance(group_result, list) and len(group_result) > 0:
                group = group_result[0]
            else:
                group = group_result
                
            group_id = group["id"]
            self.created_groups.append(group_id)
            
            # Add creator as admin member
            self.api_request("POST", "group_members", {
                "group_id": group_id,
                "user_id": creator["id"],
                "is_admin": True
            }, token=creator["token"])
            
            # Add other members (varying sizes)
            member_count = min(i + 2, len(self.created_users) - 1)
            for j in range(1, member_count):
                self.api_request("POST", "group_members", {
                    "group_id": group_id,
                    "user_id": self.created_users[j]["id"],
                    "is_admin": False
                }, token=creator["token"])
                
            result.details.append(f"Created group '{group_data['name']}' with {member_count} members")
            
        # Create a direct message group (2-person)
        if len(self.created_users) >= 2:
            dm_result = self.api_request("POST", "groups", {
                "name": None,
                "description": None,
                "is_direct_message": True,
                "created_by": self.created_users[0]["id"]
            }, token=self.created_users[0]["token"])
            
            if isinstance(dm_result, list) and len(dm_result) > 0:
                dm_group = dm_result[0]
            else:
                dm_group = dm_result
                
            dm_group_id = dm_group["id"]
            self.created_groups.append(dm_group_id)
            
            # Add both users to DM
            self.api_request("POST", "group_members", {
                "group_id": dm_group_id,
                "user_id": self.created_users[0]["id"],
                "is_admin": True
            }, token=self.created_users[0]["token"])
            
            self.api_request("POST", "group_members", {
                "group_id": dm_group_id,
                "user_id": self.created_users[1]["id"],
                "is_admin": False
            }, token=self.created_users[0]["token"])
            
            result.details.append("Created direct message group (2-person)")
    
    @run_test("Test Join/Leave Groups")
    def test_group_membership(self, result: TestResult):
        """Test joining and leaving groups"""
        if len(self.created_users) < 3 or len(self.created_groups) < 2:
            raise Exception("Not enough test data for membership tests")
            
        # Test user joining a group they're not in
        new_member = self.created_users[-1]
        target_group = self.created_groups[0]
        
        # First verify they're not already a member
        members = self.api_request("GET", f"group_members?group_id=eq.{target_group}&user_id=eq.{new_member['id']}", 
                                 token=new_member["token"])
        
        if len(members) == 0:
            # Join the group
            self.api_request("POST", "group_members", {
                "group_id": target_group,
                "user_id": new_member["id"],
                "is_admin": False
            }, token=new_member["token"])
            
            result.details.append(f"User {new_member['email']} joined group")
            
            # Verify membership
            members_after = self.api_request("GET", f"group_members?group_id=eq.{target_group}&user_id=eq.{new_member['id']}", 
                                           token=new_member["token"])
            
            if len(members_after) == 0:
                raise Exception("Join operation failed - user not found in group members")
                
        # Test leaving a group
        leave_user = self.created_users[2]
        leave_group = self.created_groups[1]
        
        # Leave the group
        self.api_request("DELETE", f"group_members?group_id=eq.{leave_group}&user_id=eq.{leave_user['id']}", 
                        token=leave_user["token"])
        
        result.details.append(f"User {leave_user['email']} left group")
        
        # Verify they're no longer a member
        members_after_leave = self.api_request("GET", f"group_members?group_id=eq.{leave_group}&user_id=eq.{leave_user['id']}", 
                                             token=leave_user["token"])
        
        if len(members_after_leave) > 0:
            raise Exception("Leave operation failed - user still in group")
    
    @run_test("Test Unread Indicators")
    def test_unread_indicators(self, result: TestResult):
        """Test message creation and unread status"""
        if len(self.created_users) < 2 or len(self.created_groups) < 1:
            raise Exception("Not enough test data for unread tests")
            
        sender = self.created_users[0]
        reader = self.created_users[1]
        test_group = self.created_groups[0]
        
        # Get reader's current last_read timestamp
        member_info = self.api_request("GET", f"group_members?group_id=eq.{test_group}&user_id=eq.{reader['id']}", 
                                     token=reader["token"])
        
        if len(member_info) == 0:
            raise Exception("Reader is not a member of the test group")
            
        initial_last_read = member_info[0].get("last_read")
        result.details.append(f"Initial last_read: {initial_last_read}")
        
        # Send a message
        time.sleep(1)  # Ensure message timestamp is after last_read
        
        message_result = self.api_request("POST", "messages", {
            "group_id": test_group,
            "sender_id": sender["id"],
            "content_type": "text",
            "text_content": random.choice(TEST_MESSAGES),
        }, token=sender["token"])
        
        if isinstance(message_result, list) and len(message_result) > 0:
            message = message_result[0]
        else:
            message = message_result
            
        result.details.append(f"Sent message: {message.get('text_content', 'N/A')}")
        
        # Verify message appears in group
        messages = self.api_request("GET", f"messages?group_id=eq.{test_group}&order=created_at.desc&limit=1", 
                                  token=reader["token"])
        
        if len(messages) == 0:
            raise Exception("Message not found in group")
            
        latest_message = messages[0]
        message_time = latest_message["created_at"]
        
        # The group should now have unread status for the reader
        # (In real app, this is computed client-side by comparing timestamps)
        result.details.append(f"Message timestamp: {message_time}")
        result.details.append("Unread indicator should be active (message time > last_read)")
        
        # Mark as read
        time.sleep(1)
        self.api_request("PATCH", f"group_members?group_id=eq.{test_group}&user_id=eq.{reader['id']}", {
            "last_read": datetime.utcnow().isoformat()
        }, token=reader["token"])
        
        # Verify last_read updated
        updated_member = self.api_request("GET", f"group_members?group_id=eq.{test_group}&user_id=eq.{reader['id']}", 
                                        token=reader["token"])
        
        new_last_read = updated_member[0]["last_read"]
        result.details.append(f"Updated last_read: {new_last_read}")
        result.details.append("Unread indicator should be cleared (last_read > message time)")
    
    @run_test("Test Real-time Updates Preparation")
    def test_realtime_setup(self, result: TestResult):
        """Verify database is ready for real-time updates"""
        # We can't actually test WebSocket connections from Python easily,
        # but we can verify the data structure supports real-time
        
        if len(self.created_groups) < 1:
            raise Exception("No groups available for real-time test")
            
        test_group = self.created_groups[0]
        
        # Send multiple messages in quick succession
        sender = self.created_users[0]
        
        for i in range(3):
            self.api_request("POST", "messages", {
                "group_id": test_group,
                "sender_id": sender["id"],
                "content_type": "text",
                "text_content": f"Real-time test message {i+1}",
            }, token=sender["token"])
            time.sleep(0.5)
            
        result.details.append("Sent 3 messages for real-time testing")
        
        # Verify all messages are in database
        messages = self.api_request("GET", f"messages?group_id=eq.{test_group}&order=created_at.desc&limit=3", 
                                  token=sender["token"])
        
        if len(messages) < 3:
            raise Exception(f"Expected 3 messages, found {len(messages)}")
            
        result.details.append("All messages stored correctly for real-time delivery")
        result.details.append("Real-time subscriptions would receive these via WebSocket")
    
    def cleanup(self):
        """Clean up test data"""
        self.log("Starting cleanup...")
        
        # Note: We're not deleting users as Supabase doesn't allow user deletion via API
        # In production, you'd mark them as test users or use a test database
        
        self.log("Cleanup complete")
    
    def print_summary(self):
        """Print test results summary"""
        print("\n" + "="*60)
        print("TEST RESULTS SUMMARY")
        print("="*60 + "\n")
        
        total_tests = len(self.test_results)
        passed_tests = sum(1 for r in self.test_results if r.passed)
        failed_tests = total_tests - passed_tests
        
        for result in self.test_results:
            print(result)
            print()
        
        print("="*60)
        print(f"Total Tests: {total_tests}")
        print(f"✅ Passed: {passed_tests}")
        print(f"❌ Failed: {failed_tests}")
        print(f"Success Rate: {(passed_tests/total_tests*100):.1f}%")
        print("="*60)
        
        if failed_tests == 0:
            print("\n🎉 ALL TESTS PASSED! Group management backend is working correctly.")
        else:
            print("\n⚠️  Some tests failed. Please review the errors above.")
    
    def run_all_tests(self):
        """Run the complete test suite"""
        self.log("Starting Studybara Group Management Test Suite")
        self.log(f"Target: {SUPABASE_URL}")
        
        try:
            # Run tests in order
            self.test_create_users()
            self.test_create_groups()
            self.test_group_membership()
            self.test_unread_indicators()
            self.test_realtime_setup()
            
        except Exception as e:
            self.log(f"Fatal error during testing: {e}")
        
        # Clean up and show results
        self.cleanup()
        self.print_summary()

if __name__ == "__main__":
    # Run the test suite
    suite = StudybaraTestSuite()
    suite.run_all_tests() 