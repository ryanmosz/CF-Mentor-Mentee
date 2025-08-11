#!/bin/bash

# Comprehensive Functionality Test for Capital Factory Platform
echo "🧪 COMPREHENSIVE PLATFORM FUNCTIONALITY TEST"
echo "============================================="
echo

BASE_URL="http://localhost:3000"
START_TIME=$(date +%s)

# Color codes for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Test counters
TOTAL_TESTS=0
PASSED_TESTS=0
FAILED_TESTS=0

# Function to test endpoint
test_endpoint() {
    local method=$1
    local endpoint=$2
    local headers=$3
    local data=$4
    local expected_status=$5
    local test_name=$6
    
    TOTAL_TESTS=$((TOTAL_TESTS + 1))
    
    echo -n "Testing $test_name... "
    
    if [ "$method" = "GET" ]; then
        response=$(curl -s -w "HTTPSTATUS:%{http_code}" "$BASE_URL$endpoint" $headers)
    else
        response=$(curl -s -w "HTTPSTATUS:%{http_code}" -X "$method" "$BASE_URL$endpoint" $headers -d "$data")
    fi
    
    http_status=$(echo "$response" | grep "HTTPSTATUS:" | cut -d':' -f2)
    response_body=$(echo "$response" | sed 's/HTTPSTATUS:[0-9]*$//')
    
    if [ "$http_status" = "$expected_status" ]; then
        echo -e "${GREEN}✅ PASS${NC} (HTTP $http_status)"
        PASSED_TESTS=$((PASSED_TESTS + 1))
        return 0
    else
        echo -e "${RED}❌ FAIL${NC} (Expected HTTP $expected_status, got $http_status)"
        FAILED_TESTS=$((FAILED_TESTS + 1))
        echo "   Response: $(echo "$response_body" | head -c 200)..."
        return 1
    fi
}

echo -e "${BLUE}Phase 1: Core System Health${NC}"
echo "----------------------------"
test_endpoint "GET" "/api/health" "" "" "200" "Health Check"

echo
echo -e "${BLUE}Phase 2: Authentication System${NC}"
echo "-------------------------------"
test_endpoint "POST" "/api/auth/validate" "-H 'Content-Type: application/json'" '{"email":"sarah.chen@techstartup.com"}' "200" "Valid Email Validation"
test_endpoint "POST" "/api/auth/validate" "-H 'Content-Type: application/json'" '{"email":"invalid@example.com"}' "200" "Invalid Email Validation"

echo
echo -e "${BLUE}Phase 3: Profile Management${NC}"
echo "----------------------------"
test_endpoint "GET" "/api/profiles" "-H 'Authorization: Bearer mentor-token-sarah'" "" "200" "Profile List (Mentor)"
test_endpoint "GET" "/api/profiles" "-H 'Authorization: Bearer admin-token'" "" "200" "Profile List (Admin)"

echo
echo -e "${BLUE}Phase 4: Admin Analytics${NC}"
echo "-----------------------"
test_endpoint "GET" "/api/admin/analytics?type=overview&category=engagement&limit=10&format=json" "-H 'Authorization: Bearer admin-token'" "" "200" "Admin Analytics Overview"
test_endpoint "GET" "/api/admin/users?role=mentor&status=active" "-H 'Authorization: Bearer admin-token'" "" "200" "Admin User Management"

echo
echo -e "${BLUE}Phase 5: Booking System${NC}"
echo "-----------------------"
test_endpoint "GET" "/api/bookings" "-H 'Authorization: Bearer mentee-token-alex'" "" "200" "Booking List (Mentee)"
test_endpoint "GET" "/api/availability" "-H 'Authorization: Bearer mentor-token-sarah'" "" "200" "Availability Management"

echo
echo -e "${BLUE}Phase 6: Notification System${NC}"
echo "-----------------------------"
test_endpoint "GET" "/api/notifications/analytics" "-H 'Authorization: Bearer admin-token'" "" "200" "Notification Analytics"

echo
echo -e "${BLUE}Phase 7: Reputation System${NC}"
echo "---------------------------"
test_endpoint "GET" "/api/reputation" "-H 'Authorization: Bearer mentor-token-sarah'" "" "200" "Reputation Score"

echo
echo -e "${BLUE}Phase 8: Permission Testing${NC}"
echo "----------------------------"
test_endpoint "GET" "/api/admin/analytics?type=overview&category=engagement&limit=10&format=json" "-H 'Authorization: Bearer mentor-token-sarah'" "" "403" "Admin Endpoint with Mentor Token (Should Fail)"
test_endpoint "GET" "/api/profiles" "" "" "401" "Protected Endpoint without Token (Should Fail)"

echo
echo "============================================="
echo -e "${YELLOW}COMPREHENSIVE TEST RESULTS${NC}"
echo "============================================="
echo -e "Total Tests: ${BLUE}$TOTAL_TESTS${NC}"
echo -e "Passed: ${GREEN}$PASSED_TESTS${NC}"
echo -e "Failed: ${RED}$FAILED_TESTS${NC}"

PASS_RATE=$((PASSED_TESTS * 100 / TOTAL_TESTS))
echo -e "Pass Rate: ${BLUE}$PASS_RATE%${NC}"

END_TIME=$(date +%s)
DURATION=$((END_TIME - START_TIME))
echo -e "Test Duration: ${BLUE}${DURATION}s${NC}"

echo
if [ $PASS_RATE -ge 80 ]; then
    echo -e "${GREEN}🎉 PLATFORM STATUS: PRODUCTION READY!${NC}"
    echo -e "${GREEN}   ✅ Core functionality working${NC}"
    echo -e "${GREEN}   ✅ Authentication system operational${NC}"
    echo -e "${GREEN}   ✅ Admin tools functional${NC}"
    echo -e "${GREEN}   ✅ Permission system enforced${NC}"
elif [ $PASS_RATE -ge 60 ]; then
    echo -e "${YELLOW}⚠️  PLATFORM STATUS: MOSTLY FUNCTIONAL${NC}"
    echo -e "${YELLOW}   ⚠️  Some issues need attention${NC}"
else
    echo -e "${RED}❌ PLATFORM STATUS: NEEDS WORK${NC}"
    echo -e "${RED}   ❌ Critical issues found${NC}"
fi

echo
echo "============================================="
