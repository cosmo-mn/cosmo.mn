import { createTestApp, TestContext } from './helpers/test-app';

describe('WhatsApp contacts', () => {
  let context: TestContext;

  beforeAll(async () => {
    context = await createTestApp();
  });

  afterAll(async () => {
    await context.app.close();
  });

  it('дугаар бүрийг албын нэр, wa.me холбоостой дарааллаар нь өгнө', async () => {
    const sales = await context.admin
      .post('/admin/whatsapp-contacts')
      .send({
        number: '+976 9911 2233',
        translations: [
          { locale: 'mn', name: 'Борлуулалт' },
          { locale: 'en', name: 'Sales' },
        ],
      })
      .expect(201);
    const hr = await context.admin
      .post('/admin/whatsapp-contacts')
      .send({
        number: '+976 8800-1122',
        translations: [{ locale: 'mn', name: 'Хүний нөөц' }],
      })
      .expect(201);

    const response = await context.guest
      .get('/public/contact/whatsapp?locale=en')
      .expect(200);

    expect(response.body).toEqual([
      {
        id: sales.body.id,
        name: 'Sales',
        number: '+976 9911 2233',
        url: 'https://wa.me/97699112233',
      },
      {
        id: hr.body.id,
        name: 'Хүний нөөц',
        number: '+976 8800-1122',
        url: 'https://wa.me/97688001122',
      },
    ]);
  });

  it('дарааллыг сольж, нуусан дугаарыг харуулахгүй', async () => {
    const contacts = await context.admin
      .get('/admin/whatsapp-contacts')
      .expect(200);
    const [sales, hr] = contacts.body as { id: number }[];

    await context.admin
      .patch('/admin/whatsapp-contacts/reorder')
      .send({ ids: [hr.id, sales.id] })
      .expect(204);
    await context.admin
      .patch(`/admin/whatsapp-contacts/${sales.id}`)
      .send({ isActive: false })
      .expect(200);

    const response = await context.guest
      .get('/public/contact/whatsapp')
      .expect(200);

    expect(response.body.map((contact: { id: number }) => contact.id)).toEqual([
      hr.id,
    ]);
  });

  it('улсын кодгүй дугаарыг хүлээж авахгүй', async () => {
    await context.admin
      .post('/admin/whatsapp-contacts')
      .send({
        number: '9911 2233',
        translations: [{ locale: 'mn', name: 'Борлуулалт' }],
      })
      .expect(400);
  });

  it('нэвтрээгүй хүн дугаар нэмж чадахгүй', async () => {
    await context.guest
      .post('/admin/whatsapp-contacts')
      .send({
        number: '+976 9911 2233',
        translations: [{ locale: 'mn', name: 'Борлуулалт' }],
      })
      .expect(401);
  });
});
