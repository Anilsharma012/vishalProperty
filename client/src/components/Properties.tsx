import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MapPin, Home, Maximize, IndianRupee, ExternalLink } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import InquiryDialog from "./InquiryDialog";

import buildingImg from "@/assets/building-exterior.jpg";
import interiorImg from "@/assets/flat-interior.jpg";
import rohtakGateImg from "@/assets/rohtak-gate.jpg";
import suncityBuildingImg from "@/assets/suncity-building.jpg";

interface Property {
  id?: string;
  title: string;
  price: number;
  location: string;
  area: number;
  areaUnit?: string;
  propertyType?: string;
  status: string;
  images: string[];
  mapLink?: string;
}

const Properties = () => {
  const navigate = useNavigate();
  const [displayProperties, setDisplayProperties] = useState<Property[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [inquiryOpen, setInquiryOpen] = useState(false);

  const fallbackProperties: Property[] = [
    {
      id: "1",
      title: "3 BHK Luxury Flat",
      price: 8500000,
      location: "Sector 36, Rohtak",
      area: 1500,
      areaUnit: "sq ft",
      propertyType: "flat",
      status: "available",
      images: [buildingImg],
      mapLink: ""
    },
    {
      id: "2",
      title: "Residential Plot",
      price: 4500000,
      location: "Suncity Heights",
      area: 200,
      areaUnit: "sq yd",
      propertyType: "plot",
      status: "available",
      images: [rohtakGateImg],
      mapLink: ""
    },
    {
      id: "3",
      title: "Commercial Space",
      price: 12000000,
      location: "Sector 3, Rohtak",
      area: 2500,
      areaUnit: "sq ft",
      propertyType: "commercial",
      status: "available",
      images: [suncityBuildingImg],
      mapLink: ""
    },
    {
      id: "4",
      title: "2 BHK Apartment",
      price: 5500000,
      location: "Suncity Projects",
      area: 1100,
      areaUnit: "sq ft",
      propertyType: "flat",
      status: "available",
      images: [interiorImg],
      mapLink: ""
    }
  ];

  const { data: properties, isLoading } = useQuery<Property[]>({
    queryKey: ["/api/properties"],
    select: (data) => data?.slice(0, 6) || fallbackProperties,
  });

  useEffect(() => {
    if (properties) {
      filterProperties(selectedCategory);
    }
  }, [properties, selectedCategory]);

  const filterProperties = (category: string) => {
    if (!properties) {
      setDisplayProperties(fallbackProperties);
      return;
    }

    if (category === "all") {
      setDisplayProperties(properties);
    } else {
      const filtered = properties.filter(
        (p) => p.propertyType === category
      );
      setDisplayProperties(filtered);
    }
  };

  const formatPrice = (price: number) => {
    if (price >= 10000000) {
      return `₹${(price / 10000000).toFixed(2)} Cr`;
    }
    return `₹${(price / 100000).toFixed(0)} Lakhs`;
  };

  return (
    <section id="properties" className="py-20">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold mb-4">Featured Properties</h2>
          <div className="w-20 h-1 bg-gradient-to-r from-primary to-secondary mx-auto mb-4" />
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Discover our handpicked selection of premium properties
          </p>
        </div>

        <div className="flex flex-wrap gap-3 justify-center mb-8">
          <Button
            variant={selectedCategory === "all" ? "default" : "outline"}
            onClick={() => setSelectedCategory("all")}
          >
            <Home className="w-4 h-4 mr-2" />
            All Properties
          </Button>
          <Button
            variant={selectedCategory === "flat" ? "default" : "outline"}
            onClick={() => setSelectedCategory("flat")}
          >
            Flats/Apartments
          </Button>
          <Button
            variant={selectedCategory === "plot" ? "default" : "outline"}
            onClick={() => setSelectedCategory("plot")}
          >
            Plots
          </Button>
          <Button
            variant={selectedCategory === "commercial" ? "default" : "outline"}
            onClick={() => setSelectedCategory("commercial")}
          >
            Commercial
          </Button>
          <Button
            variant={selectedCategory === "rental" ? "default" : "outline"}
            onClick={() => setSelectedCategory("rental")}
          >
            Rentals
          </Button>
        </div>

        {isLoading ? (
          <div className="text-center py-12">Loading properties...</div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
            {displayProperties.map((property, index) => (
              <Card
                key={property.id || index}
                className="overflow-hidden hover:shadow-xl transition-all duration-300 group cursor-pointer"
                onClick={() => navigate(`/property/${property.id}`)}
              >
                <div className="relative h-64 overflow-hidden">
                  <img
                    src={property.images[0] || buildingImg}
                    alt={property.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                  <div className="absolute top-4 right-4 bg-primary text-primary-foreground px-3 py-1 rounded-full text-sm font-semibold">
                    {formatPrice(property.price)}
                  </div>
                </div>

                <div className="p-6">
                  <h3 className="text-xl font-bold mb-3 group-hover:text-primary transition-colors">
                    {property.title}
                  </h3>

                  <div className="space-y-2 mb-4">
                    <div className="flex items-center text-muted-foreground">
                      <MapPin className="w-4 h-4 mr-2 flex-shrink-0" />
                      <span className="text-sm">{property.location}</span>
                    </div>
                    <div className="flex items-center text-muted-foreground">
                      <Maximize className="w-4 h-4 mr-2 flex-shrink-0" />
                      <span className="text-sm">
                        {property.area} {property.areaUnit || "sq ft"}
                      </span>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      className="flex-1"
                      onClick={(e) => {
                        e.stopPropagation();
                        setInquiryOpen(true);
                      }}
                    >
                      Enquire Now
                    </Button>
                    {property.mapLink && (
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={(e) => {
                          e.stopPropagation();
                          window.open(property.mapLink, "_blank");
                        }}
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

        <div className="text-center">
          <Link to="/properties/all">
            <Button size="lg" className="group">
              View All Properties
              <ExternalLink className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
            </Button>
          </Link>
        </div>
      </div>

      <InquiryDialog open={inquiryOpen} onOpenChange={setInquiryOpen} />
    </section>
  );
};

export default Properties;
