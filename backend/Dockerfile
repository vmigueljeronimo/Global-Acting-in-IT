
#Uses the dhi/dotnet .NET 10 SDK image for building the app
FROM dhi.io/dotnet:10-sdk AS build

#Sets the working directory inside the container to /src
#All following commands run from /src
WORKDIR /src

#opies only the project file first.
COPY ["LAB- ASP. DOT NET.csproj", "./"]

#Runs in the build image using the copied project file.
RUN dotnet restore "./LAB- ASP. DOT NET.csproj"

#Copies the rest of your source code into the container.
COPY . .

#Builds and publishes the app in Release mode.
#Outputs the published files to /app/publish
RUN dotnet publish "./LAB- ASP. DOT NET.csproj" -c Release -o /app/publish /p:UseAppHost=false

#Starts the runtime stage using the ASP.NET runtime image.
FROM dhi.io/dotnet:10-sdk
#needs to be changed to runtime image when available

#Sets the working directory for the runtime image to /app
WORKDIR /app

#Copies the published output from the build stage into the runtime image.
COPY --from=build /app/publish .

#Documents that the container listens on port 80
EXPOSE 80

#Sets the ASP.NET Core URL environment variable to listen on port 80 for incoming HTTP requests.
ENV ASPNETCORE_URLS=http://+:80
#Starts the app by running the published DLL
ENTRYPOINT ["dotnet", "LAB- ASP. DOT NET.dll"]