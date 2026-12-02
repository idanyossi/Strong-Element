// One-time content additions that the server applies on start.
// Each runs once per database (marker in `meta`), so editing or deleting the
// item later from the admin panel sticks.

const listings = [
  {
    key: 'add_listing_aminadav_40_2026_12',
    listing: {
      title: 'עמינדב 40, ביצרון',
      description:
        'דירת 2 חדרים מוארת ומטופחת בקומה 3, ברחוב עמינדב בשכונת ביצרון בתל אביב. סלון מרווח ומואר, מטבח מרווח ומרפסת קטנה.\n\nהדירה מושכרת כיום ב-6,500 ₪ לחודש, כך שהיא מתאימה במיוחד למי שמחפש נכס להשקעה עם הכנסה מהיום הראשון.',
      price: 2500000,
      currency: 'ILS',
      category: 'residential_sale',
      property_type: 'apartment',
      status: 'for_sale',
      city: 'תל אביב',
      neighborhood: 'ביצרון',
      address: 'עמינדב 40',
      bedrooms: 2,
      area_sqft: 57,
      floor: 3,
      balcony: true,
      features: ['מושכרת ב-6,500 ₪ לחודש', 'מרפסת קטנה'],
      image_url: '/listings/aminadav-40/living-room.jpg',
      gallery_urls: [
        '/listings/aminadav-40/kitchen.jpg',
        '/listings/aminadav-40/bedroom.jpg',
      ],
      is_featured: true,
    },
  },
];

export async function applyContentUpdatesOnce(db) {
  const meta = db.collection('meta');
  const done = [];
  for (const { key, listing } of listings) {
    if (await meta.findOne({ key })) continue;
    if (!(await db.collection('listings').findOne({ title: listing.title }))) {
      await db.collection('listings').insertOne({
        ...listing,
        id: Date.now().toString(),
        created_date: new Date().toISOString(),
      });
      done.push(listing.title);
    }
    await meta.insertOne({ key, date: new Date().toISOString() });
  }
  return done;
}
