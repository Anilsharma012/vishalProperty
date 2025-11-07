import { useParams, Link } from "react-router-dom";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import PropertyFilters, { PropertyFilterValues } from "@/components/PropertyFilters";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MapPin, Home, Maximize, IndianRupee, ArrowLeft, ExternalLink } from "lucide-react";

interface Property {
  id: string;
  title: string;
  price: number;
  location: string;
  area: number;
  areaUnit: string;
  propertyType: string;
  status: string;
  images: string[];
  mapLink?: string;
}

const PropertyCategory = () => {
  const { category } = useParams<{ category: string }>();
  const [filteredProperties, setFilteredProperties] = useState<Property[]>([]);

  const { data: properties = [], isLoading } = useQuery<Property[]>({
    queryKey: ["/api/properties"],
    select: (data) => {
      if (!data) return [];
      if (category && category !== "all") {
        return data.filter(p => p.propertyType === category);
      }
      return data;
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
    return `₹${(price / 100000).toFixed(0)} Lakhs`;
  };

  const getCategoryTitle = () => {
    if (!category || category === "all") return "All Properties";
    const titles = {
      flat: "Flats & Apartments",
      plot: "Residential Plots",
      commercial: "Commercial Properties",
      rental: "Rental Properties"
    };
    return titles[category as keyof typeof titles] || "Properties";
  };

  const displayProps = filteredProperties.length > 0 ? filteredProperties : properties;

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <div className="flex-grow py-12 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="mb-8">
            <Link to="/">
              <Button variant="ghost" className="mb-4">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Home
              </Button>
            </Link>
            
            <h1 className="text-4xl font-bold mb-2">{getCategoryTitle()}</h1>
            <p className="text-muted-foreground">
              Browse our exclusive collection of {category === "all" ? "all" : category} properties
            </p>
          </div>

          <div className="mb-8">
            <PropertyFilters onFilterChange={handleFilterChange} />
          </div>

          {isLoading ? (
            <div className="text-center py-12">Loading properties...</div>
          ) : displayProps.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No properties found matching your criteria</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {displayProps.map((property) => (
                <Card key={property.id} className="overflow-hidden hover:shadow-xl transition-shadow">
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={property.images[0] || "/placeholder.svg"}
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
                        <Maximize className="w-4 h-4 mr-2" />
                        <span className="text-sm">{property.area} {property.areaUnit}</span>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Link to={`/property/${property.id}`} className="flex-1">
                        <Button className="w-full">View Details</Button>
                      </Link>
                      {property.mapLink && (
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => window.open(property.mapLink, "_blank")}
                        >
                          <ExternalLink className="h-4 w-4" />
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

export default PropertyCategory;
