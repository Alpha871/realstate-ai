"use client";

import { z } from "zod";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { TrendingUp, Loader2, Check, ChevronsUpDown } from "lucide-react";
import { Data } from "@/lib/utils";
import { ENERGY_CERTIFICATES, PROPERTY_TYPES, URL_API } from "@/lib/constant";
import { Input } from "@/components/ui/input";
import { locationData } from "@/lib/constant";
import { Card, CardContent } from "./ui/card";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

const formSchema = z.object({
  District: z.string().min(1, "District is required"),
  City: z.string().min(1, "City is required"),
  Town: z.string().min(1, "Town is required"),
  Type: z.string().min(1, "Property type is required"),
  EnergyCertificate: z.string().min(1, "Energy certificate is required"),
  HasParking: z.boolean(),
  Elevator: z.boolean(),
  ConstructionYear: z.number().min(1900, "Enter valid construction year"),
  TotalArea: z.number().min(1, "Enter valid total area"),
  LivingArea: z.number().min(1, "Enter valid living area"),
  TotalRooms: z.number().min(1, "Enter valid room count"),
  NumberOfBathrooms: z.number().min(1, "Enter valid bathroom count"),
});

type PropertyFormValues = z.infer<typeof formSchema>;

interface PropertyFormProps {
  setSubmittedData: (data: Data | null) => void;
  setResult: (result: number | null) => void;
}

export default function PropertyForm({
  setSubmittedData,
  setResult,
}: PropertyFormProps) {
  const [districts, setDistricts] = useState<string[]>([]);
  const [cities, setCities] = useState<string[]>([]);
  const [towns, setTowns] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingDistricts, setLoadingDistricts] = useState(true);
  const [loadingCities, setLoadingCities] = useState(false);
  const [loadingTowns, setLoadingTowns] = useState(false);

  const [openDistrict, setOpenDistrict] = useState(false);
  const [openCity, setOpenCity] = useState(false);
  const [openTown, setOpenTown] = useState(false);
  const [openType, setOpenType] = useState(false);
  const [openCert, setOpenCert] = useState(false);

  useEffect(() => {
    try {
      setLoadingDistricts(true);
      const districtList = Object.keys(locationData);
      setDistricts(districtList.sort());
    } catch (error) {
      console.error("Error loading districts:", error);
      setDistricts([]);
    } finally {
      setLoadingDistricts(false);
    }
  }, []);

  const form = useForm<PropertyFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      District: "",
      City: "",
      Town: "",
      Type: "Apartment",
      EnergyCertificate: "NC",
      HasParking: true,
      Elevator: false,
      ConstructionYear: 2005,
      TotalArea: 85,
      LivingArea: 70,
      TotalRooms: 3,
      NumberOfBathrooms: 2,
    },
  });

  const handleDistrictChange = (selectedDistrict: string) => {
    try {
      setLoadingCities(true);
      form.setValue("District", selectedDistrict);
      form.setValue("City", "");
      form.setValue("Town", "");

      const districtData = locationData[selectedDistrict];
      if (!districtData) {
        setCities([]);
        setTowns([]);
        return;
      }

      const cityList = Object.keys(districtData).sort();
      setCities(cityList);
      setTowns([]);
      setOpenDistrict(false);
    } catch (error) {
      console.error("Error handling district change:", error);
      setCities([]);
      setTowns([]);
    } finally {
      setLoadingCities(false);
    }
  };

  const handleCityChange = (selectedCity: string) => {
    try {
      setLoadingTowns(true);
      form.setValue("City", selectedCity);
      form.setValue("Town", "");

      const selectedDistrict = form.getValues("District");
      if (!selectedDistrict) {
        setTowns([]);
        return;
      }

      const districtData = locationData[selectedDistrict];
      if (!districtData) {
        setTowns([]);
        return;
      }

      const townList = districtData[selectedCity];
      if (!townList) {
        setTowns([]);
        return;
      }

      setTowns([...townList].sort());
      setOpenCity(false);
    } catch (error) {
      console.error("Error handling city change:", error);
      setTowns([]);
    } finally {
      setLoadingTowns(false);
    }
  };

  async function getPredictionInputData(values: PropertyFormValues) {
    const response = await fetch(`${URL_API}/predict`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(values),
    });

    if (!response.ok) {
      throw new Error("Failed to fetch prediction");
    }

    return response.json();
  }

  const onSubmit = async (values: PropertyFormValues) => {
    setLoading(true);
    setSubmittedData(values);

    try {
      const prediction = await getPredictionInputData(values);
      setResult(prediction.predictions[0]);
    } catch (error) {
      console.error("Error fetching prediction:", error);
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 bg-background-dark rounded-xl shadow-md">
      <h2 className="text-2xl font-bold mb-6 text-text-primary-dark">
        Property Valuation
      </h2>
      <Card>
        <CardContent className="pt-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {/* LOCATION SECTION */}
              <div className="space-y-4">
                {/* District */}
                <FormField
                  control={form.control}
                  name="District"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>District *</FormLabel>
                      <Popover
                        open={openDistrict}
                        onOpenChange={setOpenDistrict}
                      >
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant="outline"
                              role="combobox"
                              className={cn(
                                "w-full justify-between",
                                !field.value && "text-muted-foreground"
                              )}
                              disabled={
                                loadingDistricts || districts.length === 0
                              }
                            >
                              {loadingDistricts ? (
                                <>
                                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                  Loading...
                                </>
                              ) : (
                                field.value || "Select district"
                              )}
                              <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-full p-0" align="start">
                          <Command>
                            <CommandInput placeholder="Search..." />
                            <CommandList>
                              <CommandEmpty>No results.</CommandEmpty>
                              <CommandGroup>
                                {districts.map((district) => (
                                  <CommandItem
                                    value={district}
                                    key={district}
                                    onSelect={() =>
                                      handleDistrictChange(district)
                                    }
                                  >
                                    <Check
                                      className={cn(
                                        "mr-2 h-4 w-4",
                                        field.value === district
                                          ? "opacity-100"
                                          : "opacity-0"
                                      )}
                                    />
                                    {district}
                                  </CommandItem>
                                ))}
                              </CommandGroup>
                            </CommandList>
                          </Command>
                        </PopoverContent>
                      </Popover>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* City and Town in same row */}
                <div className="grid grid-cols-2 gap-4">
                  {/* City */}
                  <FormField
                    control={form.control}
                    name="City"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel>City *</FormLabel>
                        <Popover open={openCity} onOpenChange={setOpenCity}>
                          <PopoverTrigger asChild>
                            <FormControl>
                              <Button
                                variant="outline"
                                role="combobox"
                                className={cn(
                                  "w-full justify-between",
                                  !field.value && "text-muted-foreground"
                                )}
                                disabled={
                                  loadingCities ||
                                  cities.length === 0 ||
                                  !form.getValues("District")
                                }
                              >
                                {loadingCities ? (
                                  <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Loading...
                                  </>
                                ) : (
                                  field.value || "Select city"
                                )}
                                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                              </Button>
                            </FormControl>
                          </PopoverTrigger>
                          <PopoverContent className="w-full p-0" align="start">
                            <Command>
                              <CommandInput placeholder="Search..." />
                              <CommandList>
                                <CommandEmpty>No results.</CommandEmpty>
                                <CommandGroup>
                                  {cities.map((city) => (
                                    <CommandItem
                                      value={city}
                                      key={city}
                                      onSelect={() => handleCityChange(city)}
                                    >
                                      <Check
                                        className={cn(
                                          "mr-2 h-4 w-4",
                                          field.value === city
                                            ? "opacity-100"
                                            : "opacity-0"
                                        )}
                                      />
                                      {city}
                                    </CommandItem>
                                  ))}
                                </CommandGroup>
                              </CommandList>
                            </Command>
                          </PopoverContent>
                        </Popover>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Town */}
                  <FormField
                    control={form.control}
                    name="Town"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel>Town *</FormLabel>
                        <Popover open={openTown} onOpenChange={setOpenTown}>
                          <PopoverTrigger asChild>
                            <FormControl>
                              <Button
                                variant="outline"
                                role="combobox"
                                className={cn(
                                  "w-full justify-between",
                                  !field.value && "text-muted-foreground"
                                )}
                                disabled={
                                  loadingTowns ||
                                  towns.length === 0 ||
                                  !form.getValues("City")
                                }
                              >
                                {loadingTowns ? (
                                  <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Loading...
                                  </>
                                ) : (
                                  field.value || "Select town"
                                )}
                                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                              </Button>
                            </FormControl>
                          </PopoverTrigger>
                          <PopoverContent className="w-full p-0" align="start">
                            <Command>
                              <CommandInput placeholder="Search..." />
                              <CommandList>
                                <CommandEmpty>No results.</CommandEmpty>
                                <CommandGroup>
                                  {towns.map((town) => (
                                    <CommandItem
                                      value={town}
                                      key={town}
                                      onSelect={(currentValue) => {
                                        form.setValue("Town", currentValue);
                                        setOpenTown(false);
                                      }}
                                    >
                                      <Check
                                        className={cn(
                                          "mr-2 h-4 w-4",
                                          field.value === town
                                            ? "opacity-100"
                                            : "opacity-0"
                                        )}
                                      />
                                      {town}
                                    </CommandItem>
                                  ))}
                                </CommandGroup>
                              </CommandList>
                            </Command>
                          </PopoverContent>
                        </Popover>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              {/* PROPERTY DETAILS SECTION */}
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  {/* Property Type */}
                  <FormField
                    control={form.control}
                    name="Type"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel>Type *</FormLabel>
                        <Popover open={openType} onOpenChange={setOpenType}>
                          <PopoverTrigger asChild>
                            <FormControl>
                              <Button
                                variant="outline"
                                role="combobox"
                                className={cn(
                                  "w-full justify-between",
                                  !field.value && "text-muted-foreground"
                                )}
                              >
                                {field.value || "Select"}
                                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                              </Button>
                            </FormControl>
                          </PopoverTrigger>
                          <PopoverContent className="w-full p-0" align="start">
                            <Command>
                              <CommandInput placeholder="Search..." />
                              <CommandList>
                                <CommandEmpty>No results.</CommandEmpty>
                                <CommandGroup>
                                  {PROPERTY_TYPES.map((type) => (
                                    <CommandItem
                                      value={type}
                                      key={type}
                                      onSelect={(currentValue) => {
                                        form.setValue("Type", currentValue);
                                        setOpenType(false);
                                      }}
                                    >
                                      <Check
                                        className={cn(
                                          "mr-2 h-4 w-4",
                                          field.value === type
                                            ? "opacity-100"
                                            : "opacity-0"
                                        )}
                                      />
                                      {type}
                                    </CommandItem>
                                  ))}
                                </CommandGroup>
                              </CommandList>
                            </Command>
                          </PopoverContent>
                        </Popover>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Energy Certificate */}
                  <FormField
                    control={form.control}
                    name="EnergyCertificate"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel>Certificate *</FormLabel>
                        <Popover open={openCert} onOpenChange={setOpenCert}>
                          <PopoverTrigger asChild>
                            <FormControl>
                              <Button
                                variant="outline"
                                role="combobox"
                                className={cn(
                                  "w-full justify-between",
                                  !field.value && "text-muted-foreground"
                                )}
                              >
                                {field.value || "Select"}
                                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                              </Button>
                            </FormControl>
                          </PopoverTrigger>
                          <PopoverContent className="w-full p-0" align="start">
                            <Command>
                              <CommandInput placeholder="Search..." />
                              <CommandList>
                                <CommandEmpty>No results.</CommandEmpty>
                                <CommandGroup>
                                  {ENERGY_CERTIFICATES.map((cert) => (
                                    <CommandItem
                                      value={cert}
                                      key={cert}
                                      onSelect={(currentValue) => {
                                        form.setValue(
                                          "EnergyCertificate",
                                          currentValue
                                        );
                                        setOpenCert(false);
                                      }}
                                    >
                                      <Check
                                        className={cn(
                                          "mr-2 h-4 w-4",
                                          field.value === cert
                                            ? "opacity-100"
                                            : "opacity-0"
                                        )}
                                      />
                                      {cert}
                                    </CommandItem>
                                  ))}
                                </CommandGroup>
                              </CommandList>
                            </Command>
                          </PopoverContent>
                        </Popover>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Construction Year */}
                <FormField
                  control={form.control}
                  name="ConstructionYear"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Construction Year *</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          placeholder="2005"
                          {...field}
                          onChange={(e) =>
                            field.onChange(Number(e.target.value))
                          }
                          min="1900"
                          max={new Date().getFullYear()}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* AREAS SECTION */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-text-primary-dark">
                  Areas
                </h3>

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="TotalArea"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Total (m²) *</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            placeholder="85"
                            {...field}
                            onChange={(e) =>
                              field.onChange(Number(e.target.value))
                            }
                            min="1"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="LivingArea"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Living (m²) *</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            placeholder="70"
                            {...field}
                            onChange={(e) =>
                              field.onChange(Number(e.target.value))
                            }
                            min="1"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              {/* ROOMS SECTION */}
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="TotalRooms"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Rooms *</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            placeholder="3"
                            {...field}
                            onChange={(e) =>
                              field.onChange(Number(e.target.value))
                            }
                            min="1"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="NumberOfBathrooms"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Bathrooms *</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            placeholder="2"
                            {...field}
                            onChange={(e) =>
                              field.onChange(Number(e.target.value))
                            }
                            min="1"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="HasParking"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Parking *</FormLabel>
                        <FormControl>
                          <RadioGroup
                            onValueChange={(value) =>
                              field.onChange(value === "true")
                            }
                            value={field.value ? "true" : "false"}
                            className="flex gap-4 mt-2"
                          >
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="true" id="parking-yes" />
                              <Label htmlFor="parking-yes">Yes</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="false" id="parking-no" />
                              <Label htmlFor="parking-no">No</Label>
                            </div>
                          </RadioGroup>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="Elevator"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Elevator *</FormLabel>
                        <FormControl>
                          <RadioGroup
                            onValueChange={(value) =>
                              field.onChange(value === "true")
                            }
                            value={field.value ? "true" : "false"}
                            className="flex gap-4 mt-2"
                          >
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="true" id="elevator-yes" />
                              <Label htmlFor="elevator-yes">Yes</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="false" id="elevator-no" />
                              <Label htmlFor="elevator-no">No</Label>
                            </div>
                          </RadioGroup>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                disabled={loading}
                className="w-full cursor-pointer gap-2 bg-primary text-black hover:bg-primary/90 disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Calculating...
                  </>
                ) : (
                  <>
                    <TrendingUp className="h-4 w-4" />
                    Predict Price
                  </>
                )}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
