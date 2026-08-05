using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using Softelle.Api.Data.Entities;
using Softelle.Api.Security;

namespace Softelle.Api.Data;

public static class DbSeeder
{
    public static void Seed(SoftelleContext context)
    {
        if (!context.Roles.Any())
        {
            context.Roles.AddRange(
                new Role { Name = "CUSTOMER" },
                new Role { Name = "ADMIN" });
            context.SaveChanges();
        }

        var adminRoleId = context.Roles.First(r => r.Name == "ADMIN").Id;
        if (!context.Clients.Any(c => c.RoleId == adminRoleId))
        {
            context.Clients.AddRange(
                new Client
                {
                    RoleId = adminRoleId,
                    FirstName = "Amelia",
                    LastName = "Laurent",
                    Email = "admin@softelle.com",
                    Phone = "0550 00 00 01",
                    HasAccount = true,
                    PasswordHash = PasswordHasher.Hash("Admin@1234"),
                    AdminRole = "super_admin",
                    CreatedAt = DateTime.UtcNow,
                },
                new Client
                {
                    RoleId = adminRoleId,
                    FirstName = "Khadija",
                    LastName = "Benali",
                    Email = "manager@softelle.com",
                    Phone = "0550 00 00 02",
                    HasAccount = true,
                    PasswordHash = PasswordHasher.Hash("Manager@1234"),
                    AdminRole = "manager",
                    CreatedAt = DateTime.UtcNow,
                },
                new Client
                {
                    RoleId = adminRoleId,
                    FirstName = "Lina",
                    LastName = "Meziane",
                    Email = "support@softelle.com",
                    Phone = "0550 00 00 03",
                    HasAccount = true,
                    PasswordHash = PasswordHasher.Hash("Support@1234"),
                    AdminRole = "support",
                    CreatedAt = DateTime.UtcNow,
                });
        }

        if (!context.OrderStatuses.Any())
        {
            context.OrderStatuses.AddRange(
                new OrderStatus { Name = "pending", Description = "En attente" },
                new OrderStatus { Name = "confirmed", Description = "Confirmée" },
                new OrderStatus { Name = "preparing", Description = "En préparation" },
                new OrderStatus { Name = "packed", Description = "Emballée" },
                new OrderStatus { Name = "shipped", Description = "Expédiée" },
                new OrderStatus { Name = "out_for_delivery", Description = "En cours de livraison" },
                new OrderStatus { Name = "delivered", Description = "Livrée" },
                new OrderStatus { Name = "completed", Description = "Terminée" },
                new OrderStatus { Name = "cancelled", Description = "Annulée" },
                new OrderStatus { Name = "returned", Description = "Retournée" },
                new OrderStatus { Name = "refunded", Description = "Remboursée" });
        }

        var typeNotificationDefs = new[]
        {
            new TypeNotification { Name = "new_order", Message = "Nouvelle commande reçue" },
            new TypeNotification { Name = "low_stock", Message = "Stock bas pour le produit" },
            new TypeNotification { Name = "new_review", Message = "Nouvel avis client" },
            new TypeNotification { Name = "new_customer", Message = "Nouveau client inscrit" },
            new TypeNotification { Name = "new_product", Message = "Nouveau produit ajouté" },
            new TypeNotification { Name = "order_cancelled", Message = "Commande annulée" },
            new TypeNotification { Name = "system", Message = "Notification système" },
        };
        foreach (var def in typeNotificationDefs)
        {
            if (!context.TypeNotifications.Any(t => t.Name == def.Name))
                context.TypeNotifications.Add(def);
        }

        if (!context.TypeOffres.Any())
        {
            context.TypeOffres.AddRange(
                new TypeOffre { Name = "Nouveau" },
                new TypeOffre { Name = "Bestseller" },
                new TypeOffre { Name = "Promo" },
                new TypeOffre { Name = "Flash Sale" });
        }

        if (!context.Sizes.Any())
        {
            context.Sizes.AddRange(
                new Size { Name = "XS" },
                new Size { Name = "S" },
                new Size { Name = "M" },
                new Size { Name = "L" },
                new Size { Name = "XL" },
                new Size { Name = "XXL" });
        }

        if (!context.Willayas.Any())
        {
            string[] names =
            {
                "Adrar", "Chlef", "Laghouat", "Oum El Bouaghi", "Batna", "Béjaïa", "Biskra", "Béchar",
                "Blida", "Bouira", "Tamanrasset", "Tébessa", "Tlemcen", "Tiaret", "Tizi Ouzou", "Alger",
                "Djelfa", "Jijel", "Sétif", "Saïda", "Skikda", "Sidi Bel Abbès", "Annaba", "Guelma",
                "Constantine", "Médéa", "Mostaganem", "M'Sila", "Mascara", "Ouargla", "Oran", "El Bayadh",
                "Illizi", "Bordj Bou Arreridj", "Boumerdès", "El Tarf", "Tindouf", "Tissemsilt", "El Oued",
                "Khenchela", "Souk Ahras", "Tipaza", "Mila", "Aïn Defla", "Naâma", "Aïn Témouchent",
                "Ghardaïa", "Relizane", "Timimoun", "Bordj Badji Mokhtar", "Ouled Djellal", "Béni Abbès",
                "In Salah", "In Guezzam", "Touggourt", "Djanet", "El M'Ghair", "El Meniaa"
            };

            for (int i = 0; i < names.Length; i++)
                context.Willayas.Add(new Willaya { Id = i + 1, Name = names[i] });
        }

        if (!context.Communes.Any() && context.Willayas.Any())
        {
            string[] remote =
            {
                "Tamanrasset", "Tindouf", "Illizi", "Béchar",
                "Adrar", "Timimoun", "In Salah", "Djanet"
            };

            var communesByWilaya = new Dictionary<int, string[]>
            {
                [1] = new[] { "Adrar", "Reggane", "Aoulef", "Tamest", "Fenoughil", "Zaouiet Kounta", "Tsabit", "Sali" },
                [2] = new[] { "Chlef", "Oued Fodda", "Ténès", "Boukadir", "Sobha", "Ouled Farès", "Beni Haoua", "Zeboudja" },
                [3] = new[] { "Laghouat", "Aflou", "Brida", "El Assafia", "Ksar El Hirane", "Mechrif", "Hassi R'Mel", "Aïn Madhi" },
                [4] = new[] { "Oum El Bouaghi", "Aïn Beïda", "Aïn M'lila", "Aïn Fakroun", "Meskiana", "Sigus", "Aïn Kercha", "Berriche" },
                [5] = new[] { "Batna", "Barika", "Merouana", "N'Gaous", "Aïn Touta", "Tazoult", "Aïn Yagout", "Arris" },
                [6] = new[] { "Béjaïa", "Akbou", "Kherrata", "Aokas", "Amizour", "Sidi Aïch", "El Kseur", "Tichy" },
                [7] = new[] { "Biskra", "Tolga", "Sidi Okba", "El Outaya", "Zeribet El Oued", "M'Chouneche", "El Kantara", "Lichana" },
                [8] = new[] { "Béchar", "Kenadsa", "Abadla", "Taghit", "Beni Ounif", "Boukais", "Lahmar" },
                [9] = new[] { "Blida", "Boufarik", "Bougara", "Larbaâ", "Meftah", "Oued El Alleug", "Mouzaïa", "El Affroun", "Chiffa" },
                [10] = new[] { "Bouira", "Lakhdaria", "Sour El Ghozlane", "Aïn El Hadjar", "Bechloul", "Aïn Turk", "El Adjiba", "M'Chedallah" },
                [11] = new[] { "Tamanrasset", "In Amguel", "Abalessa", "Silet" },
                [12] = new[] { "Tébessa", "El Aouinet", "Bir El Ater", "Oum Ali", "El Kouif", "Boukhadra", "Chéria", "Morsott" },
                [13] = new[] { "Tlemcen", "Maghnia", "Remchi", "Mansourah", "Sebdou", "Ghazaouet", "Nedroma", "Chetouane", "Ouled Mimoun", "Hennaya" },
                [14] = new[] { "Tiaret", "Sougueur", "Frenda", "Mahdia", "Aïn Deheb", "Dahmouni", "Mechraa Sfa", "Oued Lilli", "Rahouia" },
                [15] = new[] { "Tizi Ouzou", "Azazga", "Draâ El Mizan", "Larbaâ Nath Irathen", "Tizi Rached", "Aïn El Hammam", "Boghni", "Beni Douala", "Makouda" },
                [16] = new[] { "Alger-Centre", "Bab El Oued", "Kouba", "Hussein Dey", "Bir Mourad Raïs", "El Harrach", "Draria", "Dar El Beïda", "Bab Ezzouar", "Bordj El Kiffan", "Cheraga", "Staoueli", "Rouiba", "Aïn Benian", "Birkhadem" },
                [17] = new[] { "Djelfa", "Aïn Oussera", "Hassi Bahbah", "Messaad", "Dar Chioukh", "El Idrissia", "Birine", "Aïn El Bell", "Moudjebara" },
                [18] = new[] { "Jijel", "Taher", "El Milia", "Chekfa", "Ziama Mansouriah", "Djimla", "Settara", "Texenna" },
                [19] = new[] { "Sétif", "El Eulma", "Bougaâ", "Aïn Oulmène", "Bouandas", "Beni Ourtilane", "Aïn Arnat", "Aïn Azel", "Bir El Arch" },
                [20] = new[] { "Saïda", "Youb", "El Hassasna", "Sidi Boubekeur", "Aïn El Hadjar", "Ouled Brahim" },
                [21] = new[] { "Skikda", "El Harrouch", "Azzaba", "Collo", "Tamalous", "Ramdane Djamel", "Ben Azzouz", "Aïn Bouziane" },
                [22] = new[] { "Sidi Bel Abbès", "Telagh", "Sfisef", "Sidi Ali Benyoub", "Aïn El Berd", "Ben Badis", "Tessala", "Moulay Slissen" },
                [23] = new[] { "Annaba", "El Hadjar", "Berrahal", "Chetaïbi", "Seraïdi", "Aïn El Berda" },
                [24] = new[] { "Guelma", "Héliopolis", "Oued Zenati", "Bouchegouf", "Guelaât Bou Sbaâ", "Aïn Makhlouf", "Houari Boumédiène", "Boumahra Ahmed" },
                [25] = new[] { "Constantine", "El Khroub", "Hamma Bouziane", "Didouche Mourad", "Aïn Smara", "Zighoud Youcef", "Ibn Ziad", "Aïn Abid" },
                [26] = new[] { "Médéa", "Berrouaghia", "Ksar El Boukhari", "El Omaria", "Beni Slimane", "Tablat", "Aïn Boucif", "Chahbounia", "Ouzera" },
                [27] = new[] { "Mostaganem", "Aïn Tédelès", "Mazagran", "Aïn Nouïssy", "Sidi Lakhdar", "Mesra", "Bouguirat", "Hassi Mamèche", "Stidia" },
                [28] = new[] { "M'Sila", "Bou Saâda", "Sidi Aïssa", "Aïn El Melh", "Magra", "Berhoum", "Hammam Dalaâ", "Ouled Derradj" },
                [29] = new[] { "Mascara", "Tighennif", "Sig", "Mohammadia", "Oued El Abtal", "Ghriss", "Aïn Farès", "Bou Hanifia" },
                [30] = new[] { "Ouargla", "Hassi Messaoud", "Rouissat", "N'Goussa", "Sidi Khouiled", "El Borma", "Hassi Ben Abdellah", "Ain Beida" },
                [31] = new[] { "Oran", "Es Sénia", "Bir El Djir", "Aïn El Turk", "Arzew", "Bethioua", "Misserghin", "Gdyel", "Oued Tlélat", "Sidi Chami" },
                [32] = new[] { "El Bayadh", "Brézina", "Bougtob", "Aïn El Orak", "El Abiodh Sidi Cheikh", "Rogassa", "Boualem", "Boussemghoun" },
                [33] = new[] { "Illizi", "In Amenas", "Bordj Omar Driss", "Debdeb" },
                [34] = new[] { "Bordj Bou Arreridj", "El Achir", "Ras El Oued", "Mansoura", "Aïn Taghrout", "El Main", "Bordj Zemoura", "Medjana" },
                [35] = new[] { "Boumerdès", "Boudouaou", "Dellys", "Thenia", "Bordj Menaïel", "Khemis El Khechna", "Zemmouri", "Isser" },
                [36] = new[] { "El Tarf", "Besbes", "Ben M'Hidi", "El Kala", "Dréan", "Bouteldja", "Chebaita Mokhtar", "Aïn El Assel" },
                [37] = new[] { "Tindouf" },
                [38] = new[] { "Tissemsilt", "Theniet El Had", "Bordj Bounaama", "Lardjem", "Khemisti", "Ammari", "Boucaid", "Lazharia" },
                [39] = new[] { "El Oued", "Guemar", "Debila", "Robbah", "Bayadha", "Magrane", "Taleb Larbi" },
                [40] = new[] { "Khenchela", "Aïn Beïda", "Chechar", "Kais", "Babar", "Ouled Rechache", "El Mahmal", "Tamza" },
                [41] = new[] { "Souk Ahras", "Sedrata", "M'Daourouch", "El Hadaiek", "Mechroha", "Oum El Adhaim", "Taoura", "Dréa" },
                [42] = new[] { "Tipaza", "Koléa", "Bou Ismaïl", "Cherchell", "Hadjout", "Nador", "Menaceur", "Fouka", "Damous", "Gouraya" },
                [43] = new[] { "Mila", "Chelghoum Laïd", "Tadjenanet", "Ferdjioua", "Rouached", "Sidi Mérouane", "Grarem Gouga", "Oued Endja" },
                [44] = new[] { "Aïn Defla", "Khemis Miliana", "Miliana", "El Attaf", "Djelida", "Boumedfaâ", "El Abadia", "Aïn Lechiakh" },
                [45] = new[] { "Naâma", "Mécheria", "Aïn Sefra", "Sfissifa", "Moghrar", "Asla", "Tiout", "El Biod" },
                [46] = new[] { "Aïn Témouchent", "Beni Saf", "Hammam Bouhadjar", "El Amria", "Malah", "Aïn El Arbaa", "Emir Abdelkader", "Sidi Ben Adda" },
                [47] = new[] { "Ghardaïa", "Metlili", "El Guerrara", "Berriane", "Bounoura", "Daïa Ben Dahoua", "Zelfana", "Mansoura" },
                [48] = new[] { "Relizane", "Ammi Moussa", "Oued Rhiou", "Zemmoura", "Mazouna", "Sidi M'hamed Ben Ali", "Yellel", "Aïn Tarek" },
                [49] = new[] { "Timimoun", "Aougrout", "Charouine", "Ouled Saïd", "Tinerkouk", "Metarfa", "Talmine" },
                [50] = new[] { "Bordj Badji Mokhtar", "Timiaouine" },
                [51] = new[] { "Ouled Djellal", "Sidi Khaled", "Doucen", "Chaïba", "Ouled Sassi" },
                [52] = new[] { "Béni Abbès", "Igli", "Kerzaz", "El Ouata", "Timoudi", "Beni Ikhlef", "Ouled Khoudir", "Ksabi" },
                [53] = new[] { "In Salah", "Foggaret Ezzaouia" },
                [54] = new[] { "In Guezzam", "Tin Zaouatine" },
                [55] = new[] { "Touggourt", "Nezla", "Tebesbest", "Zaouia El Abidia", "Tamacine", "Balidat Ameur", "Megarine", "Sidi Slimane" },
                [56] = new[] { "Djanet", "Bordj El Haouas" },
                [57] = new[] { "El M'Ghair", "Djamaa", "Sidi Amrane", "Oum Touyour", "Sidi Khellil", "Tenedla", "M'Rara" },
                [58] = new[] { "El Meniaa", "El Golea", "Hassi Fehal", "Hassi Gara" },
            };

            var wilayaById = context.Willayas.ToDictionary(w => w.Id, w => w.Name);
            foreach (var (wilayaId, names) in communesByWilaya)
            {
                foreach (var name in names)
                {
                    context.Communes.Add(new Commune
                    {
                        WillayaId = wilayaId,
                        Name = name,
                        DeliveryPrice = remote.Contains(wilayaById[wilayaId]) ? 10 : 6,
                    });
                }
            }
        }

        if (!context.Settings.Any())
        {
            string[] remote =
            {
                "Tamanrasset", "Tindouf", "Illizi", "Béchar",
                "Adrar", "Timimoun", "In Salah", "Djanet"
            };
            var wilayas = context.Willayas
                .OrderBy(w => w.Id)
                .Select(w => new
                {
                    code = w.Id,
                    name = w.Name,
                    homeEnabled = true,
                    communeEnabled = true,
                    homeFee = remote.Contains(w.Name) ? 10 : 6,
                    communeFee = 3,
                })
                .ToList();

            var defaults = new Dictionary<string, object>
            {
                ["store"] = new
                {
                    name = "Softelle",
                    tagline = "Luxury sleepwear, satin robes & loungewear",
                    email = "hello@softelle.com",
                    phone = "0550 12 34 56",
                    currency = "DA",
                    logo = "",
                },
                ["shipping"] = new
                {
                    freeThreshold = 75,
                    dispatchHours = 24,
                    homeDays = "3–5",
                    communeDays = "2–4",
                    nationalCoverage = true,
                    wilayas,
                },
                ["payments"] = new
                {
                    cod = new { enabled = true, label = "Cash on Delivery" },
                    card = new { enabled = true, label = "Card online" },
                    label = "Payment methods",
                },
                ["taxes"] = new { enabled = false, rate = 0, includedInPrice = true },
                ["notifications"] = new
                {
                    newOrder = true,
                    lowStock = true,
                    newCustomer = true,
                    newReview = true,
                    orderCancelled = true,
                    systemAlerts = true,
                },
                ["emailTemplates"] = new
                {
                    orderConfirmed = new { subject = "Your Softelle order is confirmed", body = "Hello {name}, your order {order} has been confirmed." },
                    orderShipped = new { subject = "Your order has shipped", body = "Hello {name}, your order {order} is on its way." },
                    orderDelivered = new { subject = "Delivered", body = "Hello {name}, your order {order} has been delivered. Enjoy!" },
                },
                ["smsTemplates"] = new
                {
                    orderConfirmed = new { body = "Softelle : votre commande {order} est confirmée." },
                    orderShipped = new { body = "Softelle : votre commande {order} est expédiée." },
                },
            };

            foreach (var (key, value) in defaults)
                context.Settings.Add(new Setting { Key = key, Value = JsonSerializer.Serialize(value) });
        }

        context.SaveChanges();
    }
}