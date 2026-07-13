#!/bin/bash
# Seed script for demo wedding data
BASE="http://localhost:8080/api"

echo "🔐 Registering couple..."
AUTH=$(curl -s -X POST "$BASE/auth/register" -H "Content-Type: application/json" \
  -d '{"email":"sokha.chanthou@gmail.com","password":"wedding2027","fullName":"Sokha & Chanthou"}')
TOKEN=$(echo $AUTH | python3 -c "import sys,json; print(json.load(sys.stdin)['token'])")
echo "  ✅ Token: ${TOKEN:0:20}..."

H="Authorization: Bearer $TOKEN"

echo ""
echo "💒 Creating wedding..."
WEDDING=$(curl -s -X POST "$BASE/weddings" -H "Content-Type: application/json" -H "$H" \
  -d '{
    "title":"Sokha & Chanthou Wedding",
    "groomName":"Sokha",
    "brideName":"Chanthou",
    "weddingDate":"2027-02-14",
    "venue":"Sofitel Phnom Penh Phokeethra",
    "description":"Join us as we celebrate the beginning of our forever. Your presence is the greatest gift we could ask for. 🤍",
    "budgetCap":25000
  }')
WID=$(echo $WEDDING | python3 -c "import sys,json; print(json.load(sys.stdin)['id'])")
echo "  ✅ Wedding ID: $WID"

echo ""
echo "📅 Creating events..."
curl -s -X POST "$BASE/weddings/$WID/events" -H "Content-Type: application/json" -H "$H" \
  -d '{
    "name":"Hai Goan Gomloh (Hair Cutting Ceremony)",
    "description":"A traditional Khmer ceremony where the bride and groom have their hair symbolically cut to represent a fresh start. Family elders offer blessings.",
    "startTime":"2027-02-13T17:00:00","endTime":"2027-02-13T19:00:00",
    "location":"Family Home","address":"Street 310, Boeung Keng Kang, Phnom Penh",
    "latitude":11.5564,"longitude":104.9282,"eventOrder":1,"color":"#C9A96E"
  }' > /dev/null

curl -s -X POST "$BASE/weddings/$WID/events" -H "Content-Type: application/json" -H "$H" \
  -d '{
    "name":"Monk Blessing Ceremony",
    "description":"Buddhist monks perform the traditional blessing ceremony with chanting and holy water. Guests wear white or pastel colors.",
    "startTime":"2027-02-14T06:30:00","endTime":"2027-02-14T08:00:00",
    "location":"Wat Phnom Pagoda","address":"Norodom Blvd, Phnom Penh",
    "latitude":11.5752,"longitude":104.9225,"eventOrder":2,"color":"#FFB74D"
  }' > /dev/null

curl -s -X POST "$BASE/weddings/$WID/events" -H "Content-Type: application/json" -H "$H" \
  -d '{
    "name":"Gaat Sah (Knot-Tying Ceremony)",
    "description":"The most sacred ceremony. Guests take turns tying red threads on the couple'\''s wrists while offering blessings and prayers for prosperity.",
    "startTime":"2027-02-14T08:30:00","endTime":"2027-02-14T10:00:00",
    "location":"Wat Phnom Pagoda","address":"Norodom Blvd, Phnom Penh",
    "latitude":11.5752,"longitude":104.9225,"eventOrder":3,"color":"#B76E79"
  }' > /dev/null

curl -s -X POST "$BASE/weddings/$WID/events" -H "Content-Type: application/json" -H "$H" \
  -d '{
    "name":"Reception Lunch",
    "description":"A grand celebration with traditional Khmer music, speeches, and a spectacular feast. Dress code: Elegant / Semi-formal.",
    "startTime":"2027-02-14T11:30:00","endTime":"2027-02-14T14:00:00",
    "location":"Sofitel Grand Ballroom","address":"Sofitel Phnom Penh Phokeethra, Koh Pich",
    "latitude":11.5507,"longitude":104.9406,"eventOrder":4,"color":"#722F37"
  }' > /dev/null

curl -s -X POST "$BASE/weddings/$WID/events" -H "Content-Type: application/json" -H "$H" \
  -d '{
    "name":"Evening Afterparty 🎉",
    "description":"DJ, dancing, cocktails, and memories! This is where we let loose. Casual dress welcome.",
    "startTime":"2027-02-14T20:00:00","endTime":"2027-02-15T00:00:00",
    "location":"Eclipse Skybar","address":"Phnom Penh Tower, Monivong Blvd",
    "latitude":11.5625,"longitude":104.9204,"eventOrder":5,"color":"#7C4DFF"
  }' > /dev/null
echo "  ✅ 5 events created"

echo ""
echo "👥 Creating guests..."
GUEST=$(curl -s -X POST "$BASE/weddings/$WID/guests" -H "Content-Type: application/json" -H "$H" \
  -d '{
    "fullName":"Phanna (You!)",
    "phone":"012 987 654",
    "email":"phanna@demo.com",
    "groupName":"VIP Friends",
    "plusOneAllowed":true,
    "notes":"Demo guest account"
  }')
GUEST_TOKEN=$(echo $GUEST | python3 -c "import sys,json; print(json.load(sys.stdin)['accessToken'])")
echo "  ✅ Guest token: $GUEST_TOKEN"

# Add more guests for realistic feel
curl -s -X POST "$BASE/weddings/$WID/guests" -H "Content-Type: application/json" -H "$H" \
  -d '{"fullName":"Aunt Sopheap","phone":"012 111 222","groupName":"Family","plusOneAllowed":false}' > /dev/null
curl -s -X POST "$BASE/weddings/$WID/guests" -H "Content-Type: application/json" -H "$H" \
  -d '{"fullName":"Uncle Vannak","phone":"012 333 444","groupName":"Family","plusOneAllowed":true}' > /dev/null
curl -s -X POST "$BASE/weddings/$WID/guests" -H "Content-Type: application/json" -H "$H" \
  -d '{"fullName":"Dara & Srey Mom","phone":"098 555 666","groupName":"College Friends","plusOneAllowed":false}' > /dev/null
curl -s -X POST "$BASE/weddings/$WID/guests" -H "Content-Type: application/json" -H "$H" \
  -d '{"fullName":"Boss Visal","phone":"077 888 999","groupName":"Work","plusOneAllowed":true,"dietaryRestrictions":"Vegetarian"}' > /dev/null
echo "  ✅ 5 guests created"

echo ""
echo "💳 Setting up Ang Pao payments..."
curl -s -X POST "$BASE/weddings/$WID/payment-qr" -H "Content-Type: application/json" -H "$H" \
  -d '{
    "bankName":"ABA Bank",
    "accountName":"SOKHA PHEARUM",
    "accountNumber":"001 749 236",
    "qrImageUrl":"https://upload.wikimedia.org/wikipedia/commons/d/d0/QR_code_for_mobile_English_Wikipedia.svg",
    "description":"Preferred — instant transfer",
    "isPrimary":true
  }' > /dev/null

curl -s -X POST "$BASE/weddings/$WID/payment-qr" -H "Content-Type: application/json" -H "$H" \
  -d '{
    "bankName":"Wing Money",
    "accountName":"CHANTHOU SREY",
    "accountNumber":"012 987 654",
    "qrImageUrl":"https://upload.wikimedia.org/wikipedia/commons/d/d0/QR_code_for_mobile_English_Wikipedia.svg",
    "description":"Also accepted",
    "isPrimary":false
  }' > /dev/null
echo "  ✅ 2 payment methods configured"

echo ""
echo "📢 Creating announcements..."
curl -s -X POST "$BASE/weddings/$WID/announcements" -H "Content-Type: application/json" -H "$H" \
  -d '{
    "title":"Dress Code Reminder 👗",
    "message":"For the morning ceremonies, please wear white or pastel colors. For the reception lunch, elegant or semi-formal attire is appreciated. The afterparty is casual!",
    "channel":"ALL"
  }' > /dev/null

curl -s -X POST "$BASE/weddings/$WID/announcements" -H "Content-Type: application/json" -H "$H" \
  -d '{
    "title":"Parking Information 🚗",
    "message":"Free valet parking is available at Sofitel. For the morning ceremony at Wat Phnom, street parking is available along Norodom Blvd. We recommend using Grab for convenience!",
    "channel":"ALL"
  }' > /dev/null
echo "  ✅ 2 announcements pushed"

echo ""
echo "🪑 Creating seating tables..."
curl -s -X POST "$BASE/weddings/$WID/seating" -H "Content-Type: application/json" -H "$H" \
  -d '{"tableName":"VIP Table 1","capacity":10,"shape":"ROUND","positionX":200,"positionY":100}' > /dev/null
curl -s -X POST "$BASE/weddings/$WID/seating" -H "Content-Type: application/json" -H "$H" \
  -d '{"tableName":"Family Table A","capacity":12,"shape":"ROUND","positionX":100,"positionY":250}' > /dev/null
curl -s -X POST "$BASE/weddings/$WID/seating" -H "Content-Type: application/json" -H "$H" \
  -d '{"tableName":"Family Table B","capacity":12,"shape":"ROUND","positionX":300,"positionY":250}' > /dev/null
curl -s -X POST "$BASE/weddings/$WID/seating" -H "Content-Type: application/json" -H "$H" \
  -d '{"tableName":"Friends Table","capacity":8,"shape":"RECTANGLE","positionX":200,"positionY":400}' > /dev/null
echo "  ✅ 4 seating tables created"

echo ""
echo "💰 Adding budget items..."
curl -s -X POST "$BASE/weddings/$WID/budget" -H "Content-Type: application/json" -H "$H" \
  -d '{"category":"Venue","description":"Grand Ballroom rental","vendorName":"Sofitel Phnom Penh","estimatedCost":5000,"actualCost":4800,"paidStatus":"PAID","contributor":"Groom'\''s Family"}' > /dev/null
curl -s -X POST "$BASE/weddings/$WID/budget" -H "Content-Type: application/json" -H "$H" \
  -d '{"category":"Catering","description":"200-guest buffet + drinks","vendorName":"Sofitel Catering","estimatedCost":8000,"actualCost":7500,"paidStatus":"DEPOSIT","contributor":"Bride'\''s Family"}' > /dev/null
curl -s -X POST "$BASE/weddings/$WID/budget" -H "Content-Type: application/json" -H "$H" \
  -d '{"category":"Photography","description":"Full day coverage + album","vendorName":"Studio 28","estimatedCost":3000,"actualCost":2800,"paidStatus":"PAID","contributor":"Groom'\''s Family"}' > /dev/null
curl -s -X POST "$BASE/weddings/$WID/budget" -H "Content-Type: application/json" -H "$H" \
  -d '{"category":"Flowers","description":"Ceremony + reception arrangements","vendorName":"Bloom Phnom Penh","estimatedCost":1500,"actualCost":0,"paidStatus":"UNPAID","contributor":"Bride'\''s Family"}' > /dev/null
curl -s -X POST "$BASE/weddings/$WID/budget" -H "Content-Type: application/json" -H "$H" \
  -d '{"category":"Music/DJ","description":"Afterparty DJ + sound system","vendorName":"DJ Makara","estimatedCost":800,"actualCost":800,"paidStatus":"PAID","contributor":"Groom"}' > /dev/null
echo "  ✅ 5 budget items added"

echo ""
echo "=========================================="
echo "🎉 DEMO DATA SEEDED SUCCESSFULLY!"
echo "=========================================="
echo ""
echo "📱 Guest Portal Link:"
echo "   http://localhost:5173/invite/$GUEST_TOKEN"
echo ""
echo "📊 Dashboard Login:"
echo "   http://localhost:5173/login"
echo "   Email: sokha.chanthou@gmail.com"
echo "   Password: wedding2027"
echo "=========================================="
