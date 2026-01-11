
showActivities.addEventListener("click", ()=> {

  if (activities.style.visibility == "hidden") {
    activities.style.visibility = "visible";
  }
  else {
    activities.style.visibility = "hidden";
  }
});



async function getAccessToken() {
  const authLink = "https://www.strava.com/oauth/token";
  let response = await fetch(authLink, {
    method: "post",
    headers: {
      "Accept": "application/json; text/plain, */*",
      "Content-Type": "application/json"
    },

    body: JSON.stringify({
      client_id: "162736",
      client_secret: "d81855cab9a45de69234e34f93102effe814c82c",
      refresh_token: "9793c8112d736da3def4aec242ed816c3fd76247",
      grant_type: "refresh_token"
    })
  });

  response = await response.json();
  return response.access_token;
}


async function getAllActivities(access_token) {
  
  const perPage = 200;
  let page = 1;
  let allActivities = [];
  
  while (1) {
    const response = await fetch(`https://www.strava.com/api/v3/athlete/activities?per_page=${perPage}&page=${page}`, {
      method: "get",
      headers: {
        'Authorization': `Bearer ${access_token}`
      }
    });
  
    const activities = await response.json();
  
    if (activities.length === 0) {
      break; // plus de pages
    }
  
    allActivities = allActivities.concat(activities);
    console.log(`Page ${page}: ${activities.length} activités`);
    page++;
  }
  
  console.log(`Total récupéré : ${allActivities.length} activités`);
  return allActivities;
}


// Ne marche pas donx à terminer car l'API ne permet pas de récupérer les équipement de l'athlète
async function getAllGear(access_token) {
  const response = await fetch(`https://www.strava.com/api/v3/athlete`, {
    method: "get",
    headers: {
      'Authorization': `Bearer ${access_token}`
    }
  });

  const athlete = await response.json();
  console.log(athlete)
  return athlete;
}


function getOnlyBikeRides(allActivities) {
  var allBikeActivities = [];
  
  var cp = 0
  for (let i = 0; i < allActivities.length; i++) {
      if (allActivities[i].sport_type == "Ride" || allActivities[i].sport_type == "VirtualRide" || allActivities[i].sport_type == "MountainBikeRide") {
          allBikeActivities[cp++] = allActivities[i];
      }
  }

  return allBikeActivities; 
}


function getOnlyHRactivities(allActivities) {
  var allHRactivities = [];
  
  var cp = 0
  for (let i = 0; i < allActivities.length; i++) {
      if (allActivities[i].has_heartrate) {
          allHRactivities[cp++] = allActivities[i];
      }
  }

  return allHRactivities; 
}


function stringToDate(date) {
  const year = date.slice(0, 4);
  let month = date.slice(5, 7);
  const day = date.slice(8, 10);
  const hour = date.slice(11, 13);
  const min = date.slice(14, 16);

  switch (month) {
    case "01":
      month = "janvier";
      break;
    case "02":
      month = "février";
      break;
    case "03":
      month = "mars";
      break;
    case "04":
      month = "avril";
      break;
    case "05":
      month = "mai";
      break;
    case "06":
      month = "juin";
      break;
    case "07":
      month = "juillet";
      break;
    case "08":
      month = "août";
      break;
    case "09":
      month = "septembre";
      break;
    case "10":
      month = "octobre";
      break;
    case "11":
      month = "novembre";
      break;
    case "12":
      month = "décembre";
      break;
  }

  return day + " " + month + " " + year + " à " + hour + "h" + min;
}


function printActivities(activities, divID) {

  for (let i = 0; i < activities.length; i++) {
    const activity = activities[i];
    
    const lien = document.createElement("a");
    lien.href = `https://www.strava.com/activities/${activity.id}`;
    lien.textContent = `${stringToDate(activity.start_date)} : ${activity.name} | Distance : ${(activity.distance / 1000).toFixed(2)} km`;
    lien.target = "_blank";
    lien.classList.add("activityLink");
    
    document.getElementById(divID).appendChild(lien);

  }
}


function printSumDistance(activities, divID) {
  const div = document.getElementById(divID);

  let sum = 0;
  for (let i = 0; i < activities.length; i++) {
    sum += activities[i].distance;
  }
  const p = document.createElement("p");
  p.textContent = `Distance totale : ${(sum / 1000).toFixed(2)} km`;
  div.appendChild(p);
}
  

async function printPP(access_token, divID) {
  const response = await fetch(`https://www.strava.com/api/v3/athlete`, {
    method: "get",
    headers: {
      'Authorization': `Bearer ${access_token}`
    }
  });
  const athlete = await response.json();
  const pp = athlete.profile;
  const image = document.createElement("img");
  image.src = pp;
  image.width = 150;
  image.style.borderRadius = "10px"

  document.getElementById(divID).appendChild(image);
}


function findMaxHR(allHRactivities) {
  var maxHR = allHRactivities[0];

  for (let i = 1; i < allHRactivities.length; i++) {
    if (allHRactivities[i].max_heartrate > maxHR.max_heartrate) {
      maxHR = allHRactivities[i];
    }
  }

  return maxHR;
}

function printMaxHR(maxHR, divID) {
  const div = document.getElementById(divID);

  const p = document.createElement("p");
  p.textContent = `FC max : ${maxHR.max_heartrate}`;
  div.appendChild(p);
  
}




async function main() {
  const accessToken = await getAccessToken();
  const allActivities = await getAllActivities(accessToken);
  
  console.log("All Activities : ");
  console.log(allActivities); 
  
  const allBikeActivities = getOnlyBikeRides(allActivities);
  const allHRactivities = getOnlyHRactivities(allActivities);
  
  printSumDistance(allBikeActivities, "totDist");
  printActivities(allBikeActivities, "activities");
  printActivities(allHRactivities, "HRactivities");
  //getAllGear(accessToken);
  await printPP(accessToken, "pp")

  let FCmax = findMaxHR(allHRactivities);  
  printMaxHR(FCmax, "FCmax");
}


main();
