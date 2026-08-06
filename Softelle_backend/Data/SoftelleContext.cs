using Microsoft.EntityFrameworkCore;
using Softelle.Api.Data.Entities;

namespace Softelle.Api.Data;

public class SoftelleContext : DbContext
{
    public SoftelleContext(DbContextOptions<SoftelleContext> options) : base(options) { }

    public DbSet<Role> Roles => Set<Role>();
    public DbSet<Client> Clients => Set<Client>();
    public DbSet<Color> Colors => Set<Color>();
    public DbSet<Commune> Communes => Set<Commune>();
    public DbSet<Image> Images => Set<Image>();
    public DbSet<Notification> Notifications => Set<Notification>();
    public DbSet<Order> Orders => Set<Order>();
    public DbSet<OrderItem> OrderItems => Set<OrderItem>();
    public DbSet<OrderStatus> OrderStatuses => Set<OrderStatus>();
    public DbSet<OrderStatusOrder> OrderStatusOrders => Set<OrderStatusOrder>();
    public DbSet<ProductColor> ProductColors => Set<ProductColor>();
    public DbSet<ProductSize> ProductSizes => Set<ProductSize>();
    public DbSet<Product> Products => Set<Product>();
    public DbSet<Review> Reviews => Set<Review>();
    public DbSet<Size> Sizes => Set<Size>();
    public DbSet<TypeNotification> TypeNotifications => Set<TypeNotification>();
    public DbSet<TypeOffre> TypeOffres => Set<TypeOffre>();
    public DbSet<Willaya> Willayas => Set<Willaya>();
    public DbSet<Brand> Brands => Set<Brand>();
    public DbSet<Category> Categories => Set<Category>();
    public DbSet<Coupon> Coupons => Set<Coupon>();
    public DbSet<Setting> Settings => Set<Setting>();
    public DbSet<Address> Addresses => Set<Address>();
    public DbSet<Visit> Visits => Set<Visit>();
    public DbSet<Collection> Collections => Set<Collection>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Color>().ToTable("colors");
        modelBuilder.Entity<Image>().ToTable("images");
        modelBuilder.Entity<Notification>().ToTable("notifications");
        modelBuilder.Entity<Product>().ToTable("products");
        modelBuilder.Entity<Review>().ToTable("reviews");
        modelBuilder.Entity<Brand>().ToTable("brand");
        modelBuilder.Entity<Category>().ToTable("categories");
        modelBuilder.Entity<Collection>().ToTable("collections");
        modelBuilder.Entity<Order>().ToTable("order");
        modelBuilder.Entity<Address>().ToTable("addresses");

        modelBuilder.Entity<OrderStatusOrder>()
            .HasKey(o => new { o.OrderStatusId, o.OrderId });
        modelBuilder.Entity<ProductColor>()
            .HasKey(pc => new { pc.ProductId, pc.ColorId });
        modelBuilder.Entity<ProductSize>()
            .HasKey(ps => new { ps.ProductId, ps.SizeId });
    }
}
