# QuickBite Viva Notes

## Phase 1

**Monorepo kya hai?** Ek repository mein web, API aur shared package hain. Shared types se dono services ke data ka format consistent rehta hai.

**Request ka flow kya hai?** Home page API se restaurants mangta hai. API ka route service ko call karta hai aur service repository se list leti hai. Abhi repository demo data return karti hai.

**Prisma ka role kya hai?** Schema database ke models aur relations define karta hai. Prisma client schema se generate hota hai. Abhi API database se connected nahi hai.

**Index kyun hai?** Database ko tenant aur status ke hisaab se orders dhoondhne mein composite index madad kar sakta hai. Actual performance ko EXPLAIN ANALYZE se measure karna baqi hai.

**Practice** Shared demo restaurant ka naam change karo, phir API test aur page dobara check karo.
