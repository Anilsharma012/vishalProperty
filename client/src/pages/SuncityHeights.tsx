import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import PropertyFilters, { PropertyFilterValues } from "@/components/PropertyFilters";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MapPin, Square, Download } from "lucide-react";
import suncityHero from "@/assets/suncity-exterior.jpg";

interface Property {
  id: string;
  title: string;
  price: number;
  location: string;
  area: number;
  propertyType: string;
  status: string;
  images: string[] | null;
  mapLink: string | null;
  brochureUrl: string | null;
}

const SuncityHeights = () => {
  const [filteredProperties, setFilteredProperties] = useState<Property[]>([]);

  const { data: properties = [], isLoading } = useQuery<Property[]>({
    queryKey: ["/api/properties"],
    select: (data) => {
      if (!data) return [];
      return data.filter(p => p.location.toLowerCase().includes("suncity"));
    },
  });

  const handleFilterChange = (filters: PropertyFilterValues) => {
    let filtered = [...properties];

    if (filters.type && filters.type !== "all") {
      filtered = filtered.filter(p => p.propertyType === filters.type);
    }

    if (filters.location) {
      filtered = filtered.filter(p =>
        p.location.toLowerCase().includes(filters.location.toLowerCase())
      );
    }

    if (filters.minPrice) {
      const minPrice = parseFloat(filters.minPrice) * 100000;
      filtered = filtered.filter(p => p.price >= minPrice);
    }

    if (filters.maxPrice) {
      const maxPrice = parseFloat(filters.maxPrice) * 100000;
      filtered = filtered.filter(p => p.price <= maxPrice);
    }

    if (filters.minArea) {
      filtered = filtered.filter(p => p.area >= parseFloat(filters.minArea));
    }

    if (filters.maxArea) {
      filtered = filtered.filter(p => p.area <= parseFloat(filters.maxArea));
    }

    setFilteredProperties(filtered);
  };

  const formatPrice = (price: number) => {
    if (price >= 10000000) {
      return `₹${(price / 10000000).toFixed(2)} Cr`;
    }
    return `₹${(price / 100000).toFixed(2)} L`;
  };

  const handleWhatsAppEnquiry = (property: Property) => {
    const message = `Hi, I'm interested in ${property.title} located at ${property.location}. Price: ${formatPrice(property.price)}`;
    const whatsappUrl = `https://wa.me/919592077999?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, "_blank");
  };

  const displayProps = filteredProperties.length > 0 ? filteredProperties : properties;

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <div className="relative h-96 overflow-hidden">
        <img
          src={suncityHero}
          alt="Suncity Heights"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 to-black/50 flex items-center">
          <div className="container mx-auto px-4 text-white">
            <h1 className="text-5xl font-bold mb-4">Suncity Heights</h1>
            <p className="text-xl max-w-2xl">
              Premium residential and commercial properties in the heart of Rohtak
            </p>
          </div>
        </div>
      </div>

      <div className="flex-grow py-12 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="mb-8">
            <PropertyFilters onFilterChange={handleFilterChange} />
          </div>

          {isLoading ? (
            <div className="text-center py-12">Loading properties...</div>
          ) : displayProps.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No properties available at Suncity Heights</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {displayProps.map((property) => (
                <Card key={property.id} className="overflow-hidden hover:shadow-xl transition-shadow">
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={property.images?.[0] || "/placeholder.svg"}
                      alt={property.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-4 right-4 bg-primary text-primary-foreground px-3 py-1 rounded-full text-sm font-semibold">
                      {formatPrice(property.price)}
                    </div>
                  </div>

                  <div className="p-6">
                    <h3 className="text-xl font-bold mb-3">{property.title}</h3>
                    
                    <div className="space-y-2 mb-4">
                      <div className="flex items-center text-muted-foreground">
                        <MapPin className="w-4 h-4 mr-2" />
                        <span className="text-sm">{property.location}</span>
                      </div>
                      <div className="flex items-center text-muted-foreground">
                        <Square className="w-4 h-4 mr-2" />
                        <span className="text-sm">{property.area} sq ft</span>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Button 
                        className="flex-1"
                        onClick={() => handleWhatsAppEnquiry(property)}
                      >
                        Enquire Now
                      </Button>
                      {property.brochureUrl && (
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => window.open(property.brochureUrl || "", "_blank")}
                        >
                          <Download className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>

      <Footer />
      <WhatsAppFloat />
    </div>
  );
};

export default SuncityHeights;
