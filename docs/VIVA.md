# Viva notes in Roman Urdu

**Order ka flow kya hai?** Customer menu se item add karta hai. Cart ke baad map pin select hoti hai aur API order banati hai. Price server menu se calculate hoti hai.

**Code kahan hai?** Route apps/api/src/routes/orders.ts mein hai. Business rules domain/orders.ts mein hain. Order service state aur simulation chalati hai. Demo repository memory mein orders rakhti hai.

**Live tracking kaise hoti hai?** Socket.IO status aur rider point browser ko bhejta hai. Simulation har second point ko kitchen se destination ki taraf move karti hai.

**Map kaise banta hai?** Leaflet map render karta hai aur OpenStreetMap tiles use hoti hain. Checkout par click se pin move hoti hai.

**Kitchen dashboard kya karta hai?** Menu price aur availability edit hoti hai. GraphQL se order count, delivered count aur revenue milta hai.

**Cache kaise chalti hai?** Pehle catalog cache dekhi jati hai. Miss par repository se data aata hai. Menu update par cache clear hoti hai. Default memory mode hai.

**Invoice kaise banta hai?** Delivered event consumer ko milta hai. PDFKit invoice banata hai aur tracking page par download link nazar aata hai.

**Kya data permanent hai?** Abhi demo memory mein hai. API restart se orders clear ho sakte hain. PostgreSQL persistence aur private accounts pending hain.

**Practice** Ek dish ki price Kitchen demo mein change karo. Phir menu aur cart mein nayi price check karo.
