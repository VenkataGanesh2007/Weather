let form = document.getElementById("weather-form");
let city = document.getElementById("city");
let errorDisplay = document.getElementById("error-card");
let error = document.getElementById("error");
let animate = document.getElementById("search-box");
let temp = document.getElementById("temp");
let weatherDetails = document.getElementById("display");
let cityDisplay = document.getElementById("city-feild");
let state = document.getElementById("state");
let country = document.getElementById("country");
let weatherCondn = document.getElementById("weather-condition");
let feel = document.getElementById("feels-like");
let humidity = document.getElementById("humidity");
let windspeed = document.getElementById("wind-speed");
let pressure = document.getElementById("pressure");
let visibility =document.getElementById("visibility");
let weatherConditions = {
    0: "Clear Sky",
    1: "Mainly Clear",
    2: "Partly Cloudy",
    3: "Overcast",
    45: "Fog",
    48: "Depositing Rime Fog",
    51: "Light Drizzle",
    53: "Moderate Drizzle",
    55: "Dense Drizzle",
    61: "Slight Rain",
    63: "Moderate Rain",
    65: "Heavy Rain",
    71: "Slight Snowfall",
    73: "Moderate Snowfall",
    75: "Heavy Snowfall",
    80: "Rain Showers",
    81: "Moderate Rain Showers",
    82: "Heavy Rain Showers",
    95: "Thunderstorm"
};
function showError(err){
    errorDisplay.classList.add("active")
    setTimeout(() => {
        errorDisplay.classList.remove("active");
        
    }, 3000);
}
async function getlocation(city) {
    
    let response = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`);
    
    try{
        if(!response.ok){
            throw new Error("Error : " + response.status);
        }
        else{
            try{
                let data = await response.json();
                if(!data.results || data.results.length === 0){
                    throw new Error("City not found");
                }
                else{
                    let latitude = data.results[0].latitude;
                    let longitude = data.results[0].longitude;
                    let state = data.results[0].admin1;
                    let country = data.results[0].country;
                    console.log(data);
                    return [state,country,await getWeather(latitude,longitude)];
                }
            }
            catch(err){
                showError(error);
            }
            
            
        }
    }
    catch(err){
        showError(err)
    }   
}
async function getWeather(latitude,longitude) {
    let response = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,surface_pressure,cloud_cover`);
    try{
        if(!response.ok){
            throw new Error("Error : " + response.status);
        }
        else{
            try{
                let data = await response.json();
                if(!data.current || data.current.length === 0){
                    throw new Error("Can't fetch right now");
                }
                else{
                    return data.current;
                }
            }
            catch(err){
                showError(err);
            }
        }
    }
    catch(err){
        showError(err)
    } 
    
}

form.addEventListener("submit",async(event)=>{
    event.preventDefault();
    let cityName = city.value.trim();
    try{
        if (cityName === "" || cityName === " "){
            throw new Error("Please Enter a City Name")
        }
        else{
            animate.classList.remove("error-animate");
            
            let temperature = await getlocation(cityName);
            temp.textContent = Math.round(temperature[2].temperature_2m);
            cityDisplay.textContent = cityName;
            state.textContent = temperature[0];
            country.textContent = temperature[1];
            weatherCondn.textContent = weatherConditions[temperature[2].weather_code];
            feel.textContent = "feels like " + String(temperature[2].apparent_temperature);
            humidity.textContent = temperature[2].relative_humidity_2m + "%"
            windspeed.textContent = temperature[2].wind_speed_10m + "km/h";
            pressure.textContent = temperature[2].surface_pressure +"hPa";
            visibility.textContent = temperature[2].cloud_cover + "%";
            weatherDetails.classList.add("active")
            
        }

        
    }
    catch(err){
        error.textContent = err.message;
        animate.classList.remove("error-animate")
        void animate.offsetWidth;
        animate.classList.add("error-animate");
        showError(err)
        
    }
});
